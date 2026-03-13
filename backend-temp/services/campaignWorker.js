const db = require("../database/db");
const { sendMessageViaMeta } = require("./metaWebhookService");

// Simple in-process lock to prevent overlapping queue runs.
// Future improvement: replace SQLite queue with Redis + BullMQ for scaling.
let workerRunning = false;

function sleep(ms){
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function processCampaignQueue(){

  if (workerRunning) return;
  workerRunning = true;

  try {
    db.all(
      "SELECT * FROM campaign_queue WHERE status='pending' LIMIT 20",
      [],
      async (err,rows)=>{

        if(err || !rows?.length){
          workerRunning = false;
          return;
        }

        try {
          for(const row of rows){

            await sleep(500); // prevents WhatsApp rate limit

            // get campaign
            const campaign = await new Promise((resolve)=>{
              db.get(
                "SELECT * FROM campaigns WHERE id=?",
                [row.campaign_id],
                (err,campaign)=>resolve(campaign)
              )
            });

            if(!campaign) continue;

            // skip paused campaigns
            if(campaign.status && campaign.status !== "running"){
              continue;
            }

            // check lead opt-out
            const lead = await new Promise((resolve)=>{
              db.get(
                "SELECT opt_out FROM leads WHERE phone_no=?",
                [row.phone],
                (err,lead)=>resolve(lead)
              )
            });

            if(lead?.opt_out === 1){
              db.run(
                "UPDATE campaign_queue SET status='skipped' WHERE id=?",
                [row.id]
              );
              continue;
            }

            // mark sending
            db.run(
              "UPDATE campaign_queue SET status='sending' WHERE id=?",
              [row.id]
            );

            // get integration
            const integration = await new Promise((resolve)=>{
              db.get(
                "SELECT * FROM integrations WHERE user_id=? AND platform='whatsapp'",
                [campaign.user_id],
                (err,integration)=>resolve(integration)
              )
            });

            if(!integration) continue;

            const config = JSON.parse(integration.config || "{}");

            try{

              // personalization
              let message = campaign.template_content || "Hello {{name}}"

              message = message.replace(/{{name}}/g,row.name || "Customer")
              message = message.replace(/{{phone}}/g,row.phone || "")

              const res = await sendMessageViaMeta({
                platform:"whatsapp",
                recipientId:row.phone,
                message,
                accessToken:config.accessToken,
                phoneNumberId:config.phoneNumberId
              });

              await sleep(300); // safe API delay

              const messageId = res?.messages?.[0]?.id;

              // store message tracking
              db.run(
                "INSERT INTO campaign_messages (campaign_id,message_id,phone,status) VALUES (?,?,?,?)",
                [row.campaign_id,messageId,row.phone,"sent"]
              );

              // update queue
              db.run(
                "UPDATE campaign_queue SET status='sent' WHERE id=?",
                [row.id]
              );

              // update analytics
              db.run(
                "UPDATE campaigns SET sent = sent + 1 WHERE id=?",
                [row.campaign_id]
              );

              // logging
              db.run(
                "INSERT INTO logs(type,user_id,endpoint,response_status) VALUES (?,?,?,?)",
                ["campaign_send",campaign.user_id,"meta_api",200]
              );

            }catch(e){

              if((row.attempts || 0) < 3){

                db.run(
                  "UPDATE campaign_queue SET status='pending', attempts = attempts + 1 WHERE id=?",
                  [row.id]
                )

              }else{

                db.run(
                  "UPDATE campaign_queue SET status='failed' WHERE id=?",
                  [row.id]
                );

              }

            }

          }
        } finally {
          workerRunning = false;
        }

      }
    );
  } catch (e) {
    console.error("Campaign worker error:", e);
    workerRunning = false;
  }

}

module.exports = { processCampaignQueue };
module.exports.isWorkerRunning = () => workerRunning;