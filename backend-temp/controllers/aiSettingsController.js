const db = require("../database/db");

exports.saveAISettings = (req, res) => {
  const userId = req.user?.id ?? req.body?.user_id;
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }
  const {
    business_name,
    business_type,
    business_description,
    business_address,
    business_contact_phone,
    cities_served,
    ai_agent_purpose,
    tone_of_conversation,
    ai_response_length,
    main_product_service,
    pricing_information,
    working_days,
    working_hours_start,
    working_hours_end,
    lead_questions,
    site_visit_times,
    conversation_goals,
    ai_restrictions,
    knowledge_base_file_path,
  } = req.body || {};
  const user_id = userId;

  const createdAt = new Date().toISOString();
  const updatedAt = createdAt;

  const sql = `
    INSERT INTO ai_settings (
      user_id,
      business_name,
      business_type,
      business_description,
      business_address,
      business_contact_phone,
      cities_served,
      ai_agent_purpose,
      tone_of_conversation,
      ai_response_length,
      main_product_service,
      pricing_information,
      working_days,
      working_hours_start,
      working_hours_end,
      lead_questions,
      site_visit_times,
      conversation_goals,
      ai_restrictions,
      knowledge_base_file_path,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const params = [
    user_id ?? null,
    business_name ?? null,
    business_type ?? null,
    business_description ?? null,
    business_address ?? null,
    business_contact_phone ?? null,
    JSON.stringify(cities_served || []),
    ai_agent_purpose ?? null,
    tone_of_conversation ?? null,
    ai_response_length ?? null,
    main_product_service ?? null,
    pricing_information ?? null,
    JSON.stringify(working_days || []),
    working_hours_start ?? null,
    working_hours_end ?? null,
    JSON.stringify(lead_questions || []),
    JSON.stringify(site_visit_times || []),
    JSON.stringify(conversation_goals || []),
    ai_restrictions ?? null,
    knowledge_base_file_path ?? null,
    createdAt,
    updatedAt,
  ];

  db.run(sql, params, function (err) {
    if (err) {
      console.error("DB Save Error:", err.message);
      return res.status(500).json({ message: "Database error: " + err.message });
    }
    return res.status(200).json({ message: "AI Settings saved successfully", id: this.lastID });
  });
};

exports.getAISettings = (req, res) => {
  const userId = req.user?.id ?? req.query?.user_id;
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const sql = `
    SELECT *
    FROM ai_settings
    WHERE user_id = ?
    ORDER BY created_at DESC, id DESC
    LIMIT 1
  `;

  db.get(sql, [userId], (err, row) => {
    if (err) {
      console.error("DB Load Error:", err.message);
      return res.status(500).json({ message: "Database error: " + err.message });
    }

    if (!row) {
      return res.status(200).json({ message: "No AI settings found", data: null });
    }

    let parsedRow = { ...row };
    try {
      parsedRow.cities_served = row.cities_served ? JSON.parse(row.cities_served) : [];
    } catch {
      parsedRow.cities_served = [];
    }
    try {
      parsedRow.working_days = row.working_days ? JSON.parse(row.working_days) : [];
    } catch {
      parsedRow.working_days = [];
    }
    try {
      parsedRow.lead_questions = row.lead_questions ? JSON.parse(row.lead_questions) : [];
    } catch {
      parsedRow.lead_questions = [];
    }
    try {
      parsedRow.site_visit_times = row.site_visit_times ? JSON.parse(row.site_visit_times) : [];
    } catch {
      parsedRow.site_visit_times = [];
    }
    try {
      parsedRow.conversation_goals = row.conversation_goals ? JSON.parse(row.conversation_goals) : [];
    } catch {
      parsedRow.conversation_goals = [];
    }

    return res.status(200).json({
      message: "AI Settings loaded successfully",
      data: parsedRow,
    });
  });
};
