/**
 * Safely modernize Indian state, union territory, and district/city names,
 * merge Daman & Diu into Dadra and Nagar Haveli and Daman and Diu without
 * breaking existing foreign keys, and add Telangana, Ladakh, and missing districts.
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

const STATE_NAME_UPDATES = [
  { id: 5, oldName: "GUJRAT", newName: "GUJARAT" },
  { id: 8, oldName: "JAMMU & KASHMIR", newName: "JAMMU AND KASHMIR" },
  { id: 17, oldName: "ORISSA", newName: "ODISHA" },
  { id: 27, oldName: "PONDICHERY", newName: "PUDUCHERRY" },
  { id: 28, oldName: "LAKSHDWEEP", newName: "LAKSHADWEEP" },
  { id: 30, oldName: "DADRA & NAGAR", newName: "DADRA AND NAGAR HAVELI AND DAMAN AND DIU" },
  { id: 32, oldName: "ANDAMAN & NICOBAR", newName: "ANDAMAN AND NICOBAR ISLANDS" },
  { id: 33, oldName: "UTTARANCHAL", newName: "UTTARAKHAND" },
  { id: 35, oldName: "CHATTISGARH", newName: "CHHATTISGARH" },
];

const CITY_NAME_UPDATES = [
  { id: 15, oldName: "Mahbubnagar", newName: "Mahabubnagar" },
  { id: 21, oldName: "Rangareddi", newName: "Rangareddy" },
  { id: 23, oldName: "Vishakhapatnam", newName: "Visakhapatnam" },
  { id: 52, oldName: "Marigaon", newName: "Morigaon" },
  { id: 55, oldName: "North Cachar Hills", newName: "Dima Hasao" },
  { id: 56, oldName: "Sibsagar", newName: "Sivasagar" },
  { id: 106, oldName: "Kawardha", newName: "Kabirdham" },
  { id: 126, oldName: "Amreli District", newName: "Amreli" },
  { id: 154, oldName: "Gurgaon", newName: "Gurugram" },
  { id: 155, oldName: "Hissar", newName: "Hisar" },
  { id: 162, oldName: "Mewat", newName: "Nuh" },
  { id: 168, oldName: "Sonepat", newName: "Sonipat" },
  { id: 176, oldName: "Kulu", newName: "Kullu" },
  { id: 184, oldName: "Badgam", newName: "Budgam" },
  { id: 185, oldName: "Bandipore", newName: "Bandipora" },
  { id: 186, oldName: "Baramula", newName: "Baramulla" },
  { id: 195, oldName: "Rajauri", newName: "Rajouri" },
  { id: 220, oldName: "Belgaum", newName: "Belagavi" },
  { id: 221, oldName: "Bijapur", newName: "Vijayapura" },
  { id: 223, oldName: "Bellary", newName: "Ballari" },
  { id: 224, oldName: "Bangalore Rural District", newName: "Bengaluru Rural" },
  { id: 225, oldName: "Bangalore Urban District", newName: "Bengaluru Urban" },
  { id: 227, oldName: "Chikmagalur", newName: "Chikkamagaluru" },
  { id: 233, oldName: "Gulbarga", newName: "Kalaburagi" },
  { id: 235, oldName: "Haveri District", newName: "Haveri" },
  { id: 240, oldName: "Mysore", newName: "Mysuru" },
  { id: 242, oldName: "Shimoga", newName: "Shivamogga" },
  { id: 243, oldName: "Tumkur", newName: "Tumakuru" },
  { id: 248, oldName: "Yadagiri", newName: "Yadgir" },
  { id: 265, oldName: "Ashok Nagar", newName: "Ashoknagar" },
  { id: 282, oldName: "Hoshangabad", newName: "Narmadapuram" },
  { id: 313, oldName: "Ahmednagar", newName: "Ahilyanagar" },
  { id: 315, oldName: "Amrawati", newName: "Amravati" },
  { id: 316, oldName: "Aurangabad", newName: "Chhatrapati Sambhajinagar" },
  { id: 323, oldName: "Gondiya", newName: "Gondia" },
  { id: 330, oldName: "Mumbai suburban", newName: "Mumbai Suburban" },
  { id: 335, oldName: "Osmanabad", newName: "Dharashiv" },
  { id: 385, oldName: "Baleswar", newName: "Balasore" },
  { id: 387, oldName: "Debagarh", newName: "Deogarh" },
  { id: 392, oldName: "Jajapur", newName: "Jajpur" },
  { id: 395, oldName: "Kendujhar", newName: "Keonjhar" },
  { id: 416, oldName: "Firozpur", newName: "Ferozepur" },
  { id: 426, oldName: "Mukatsar", newName: "Sri Muktsar Sahib" },
  { id: 427, oldName: "Nawan Shehar", newName: "Shaheed Bhagat Singh Nagar" },
  { id: 444, oldName: "Dungapur", newName: "Dungarpur" },
  { id: 447, oldName: "Juhnjhunun", newName: "Jhunjhunu" },
  { id: 510, oldName: "Pithoragharh", newName: "Pithoragarh" },
  { id: 516, oldName: "Allahabad", newName: "Prayagraj" },
  { id: 522, oldName: "Badaun", newName: "Budaun" },
  { id: 523, oldName: "Bagpat", newName: "Baghpat" },
  { id: 536, oldName: "Kanshiram Nagar", newName: "Kasganj" },
  { id: 541, oldName: "Faizabad", newName: "Ayodhya" },
  { id: 545, oldName: "Gorkakhpur", newName: "Gorakhpur" },
  { id: 549, oldName: "Mahamaya Nagar", newName: "Hathras" },
  { id: 552, oldName: "Jyotiba Phule Nagar", newName: "Amroha" },
  { id: 553, oldName: "Jaunpur District", newName: "Jaunpur" },
  { id: 581, oldName: "Sant Ravidas Nagar", newName: "Bhadohi" },
  { id: 588, oldName: "Bardhaman", newName: "Purba Bardhaman" },
  { id: 597, oldName: "Midnapore", newName: "Paschim Medinipur" },
];

const TELANGANA_CITY_IDS = [4, 9, 11, 12, 15, 16, 17, 19, 21, 25];
const LADAKH_CITY_IDS = [189, 192];
const DAMAN_DIU_CITY_IDS = [112, 113];

const ALL_STATE_REF_TABLES = [
  "city",
  "employees",
  "firm_branches",
  "invoice_contacts",
  "party_branches",
  "user_contacts",
  "party_addresses_archive",
];

// Active master tables where state_id should stay synchronized with moved districts
const ACTIVE_MASTER_TABLES = [
  "employees",
  "firm_branches",
  "party_branches",
  "user_contacts",
];

const ALL_CITY_REF_TABLES = [
  "employees",
  "firm_branches",
  "invoice_contacts",
  "party_branches",
  "user_contacts",
  "party_addresses_archive",
];

const NEW_CITIES = [
  // Chandigarh (31)
  { stateKey: 31, name: "Chandigarh" },
  // Lakshadweep (28)
  { stateKey: 28, name: "Kavaratti" },
  { stateKey: 28, name: "Agatti" },
  { stateKey: 28, name: "Minicoy" },
  // Dadra & Nagar Haveli and Daman & Diu (30)
  { stateKey: 30, name: "Silvassa" },
  { stateKey: 30, name: "Dadra and Nagar Haveli" },
  // Haryana (6)
  { stateKey: 6, name: "Charkhi Dadri" },
  // Delhi (25)
  { stateKey: 25, name: "Shahdara" },
  { stateKey: 25, name: "South East Delhi" },
  // Maharashtra (12)
  { stateKey: 12, name: "Palghar" },
  { stateKey: 12, name: "Navi Mumbai" },
  { stateKey: 12, name: "Pimpri-Chinchwad" },
  // Gujarat (5)
  { stateKey: 5, name: "Aravalli" },
  { stateKey: 5, name: "Botad" },
  { stateKey: 5, name: "Chhota Udaipur" },
  { stateKey: 5, name: "Devbhoomi Dwarka" },
  { stateKey: 5, name: "Gir Somnath" },
  { stateKey: 5, name: "Mahisagar" },
  { stateKey: 5, name: "Morbi" },
  { stateKey: 5, name: "Tapi" },
  // West Bengal (24)
  { stateKey: 24, name: "Paschim Bardhaman" },
  { stateKey: 24, name: "Purba Medinipur" },
  { stateKey: 24, name: "Alipurduar" },
  { stateKey: 24, name: "Jhargram" },
  { stateKey: 24, name: "Kalimpong" },
  // Telangana (dynamic ID resolved by name)
  { stateKey: "TELANGANA", name: "Sangareddy" },
  { stateKey: "TELANGANA", name: "Medchal-Malkajgiri" },
  { stateKey: "TELANGANA", name: "Siddipet" },
  { stateKey: "TELANGANA", name: "Suryapet" },
  { stateKey: "TELANGANA", name: "Nirmal" },
  { stateKey: "TELANGANA", name: "Jagitial" },
  { stateKey: "TELANGANA", name: "Kamareddy" },
  { stateKey: "TELANGANA", name: "Mancherial" },
  { stateKey: "TELANGANA", name: "Vikarabad" },
  { stateKey: "TELANGANA", name: "Hanumakonda" },
];

async function syncSequences(trx) {
  await trx.raw(
    "SELECT setval(pg_get_serial_sequence('state', 'id'), COALESCE((SELECT MAX(id) FROM state), 1), true)"
  );
  await trx.raw(
    "SELECT setval(pg_get_serial_sequence('city', 'id'), COALESCE((SELECT MAX(id) FROM city), 1), true)"
  );
}

async function ensureState(trx, name, actorId) {
  const existing = await trx("state")
    .whereRaw("UPPER(TRIM(name)) = ?", [name.toUpperCase()])
    .first();

  if (existing) {
    if (!existing.is_active) {
      await trx.raw(
        "UPDATE state SET is_active = true, updated_by = ?, updated_at = NOW() WHERE id = ?",
        [actorId, existing.id]
      );
    }
    return existing.id;
  }

  const [inserted] = await trx("state")
    .insert({
      name,
      is_active: true,
      created_by: actorId,
      updated_by: actorId,
    })
    .returning("id");

  return typeof inserted === "object" ? inserted.id : inserted;
}

async function isCityReferenced(trx, cityId) {
  for (const tbl of ALL_CITY_REF_TABLES) {
    if (await trx.schema.hasTable(tbl)) {
      const hit = await trx(tbl).where({ city_id: cityId }).first();
      if (hit) return true;
    }
  }
  return false;
}

async function isStateReferenced(trx, stateId) {
  for (const tbl of ALL_STATE_REF_TABLES) {
    if (await trx.schema.hasTable(tbl)) {
      const hit = await trx(tbl).where({ state_id: stateId }).first();
      if (hit) return true;
    }
  }
  return false;
}

exports.up = async function up(knex) {
  await knex.transaction(async (trx) => {
    const stateCountRow = await trx("state").count("id as count").first();
    if (!stateCountRow || Number(stateCountRow.count) === 0) {
      // Fresh unseeded database: updated seed files will populate these records
      return;
    }

    await syncSequences(trx);

    const actorUser = await trx("users").where({ id: 1 }).first();
    const actorId = actorUser ? 1 : null;

    // 1. Update state names cleanly without altering primary keys
    for (const { id, oldName, newName } of STATE_NAME_UPDATES) {
      await trx("state")
        .where({ id })
        .whereRaw("UPPER(TRIM(name)) = ?", [oldName.toUpperCase()])
        .update({ name: newName, updated_by: actorId, updated_at: trx.fn.now() });
    }

    // 2. Ensure Telangana & Ladakh states exist
    const telanganaId = await ensureState(trx, "TELANGANA", actorId);
    const ladakhId = await ensureState(trx, "LADAKH", actorId);

    // 3. Safely merge DAMAN & DIU (29) -> DADRA AND NAGAR HAVELI AND DAMAN AND DIU (30)
    const oldDamanState = await trx("state").where({ id: 29 }).first();
    const mergedUtState = await trx("state").where({ id: 30 }).first();
    if (oldDamanState && mergedUtState) {
      for (const tbl of ALL_STATE_REF_TABLES) {
        if (await trx.schema.hasTable(tbl)) {
          await trx.raw("UPDATE ?? SET state_id = ? WHERE state_id = ?", [tbl, 30, 29]);
        }
      }
      await trx.raw(
        "UPDATE state SET is_active = false, updated_by = ?, updated_at = NOW() WHERE id = ?",
        [actorId, 29]
      );
    }

    // 4. Rename & fix spelling typos in existing city rows (preserving city.id)
    for (const { id, oldName, newName } of CITY_NAME_UPDATES) {
      await trx("city")
        .where({ id })
        .whereRaw("UPPER(TRIM(name)) = ?", [oldName.toUpperCase()])
        .update({ name: newName, updated_by: actorId, updated_at: trx.fn.now() });
    }

    // 5. Move Telangana & Ladakh districts to their respective states + sync active master tables
    await trx("city")
      .whereIn("id", TELANGANA_CITY_IDS)
      .where({ state_id: 1 })
      .update({ state_id: telanganaId, updated_by: actorId, updated_at: trx.fn.now() });

    await trx("city")
      .whereIn("id", LADAKH_CITY_IDS)
      .where({ state_id: 8 })
      .update({ state_id: ladakhId, updated_by: actorId, updated_at: trx.fn.now() });

    for (const tbl of ACTIVE_MASTER_TABLES) {
      if (await trx.schema.hasTable(tbl)) {
        await trx.raw(
          `UPDATE ?? SET state_id = ? WHERE state_id = 1 AND city_id IN (${TELANGANA_CITY_IDS.map(() => "?").join(",")})`,
          [tbl, telanganaId, ...TELANGANA_CITY_IDS]
        );

        await trx.raw(
          `UPDATE ?? SET state_id = ? WHERE state_id = 8 AND city_id IN (${LADAKH_CITY_IDS.map(() => "?").join(",")})`,
          [tbl, ladakhId, ...LADAKH_CITY_IDS]
        );
      }
    }

    // 6. Insert missing UT/state cities idempotently
    for (const entry of NEW_CITIES) {
      const targetStateId =
        entry.stateKey === "TELANGANA"
          ? telanganaId
          : entry.stateKey === "LADAKH"
            ? ladakhId
            : entry.stateKey;

      const stateExists = await trx("state").where({ id: targetStateId }).first();
      if (!stateExists) continue;

      const cityExists = await trx("city")
        .where({ state_id: targetStateId })
        .whereRaw("UPPER(TRIM(name)) = ?", [entry.name.toUpperCase()])
        .first();

      if (!cityExists) {
        await trx("city").insert({
          name: entry.name,
          state_id: targetStateId,
          is_active: true,
          created_by: actorId,
          updated_by: actorId,
        });
      }
    }

    await syncSequences(trx);
  });
};

exports.down = async function down(knex) {
  await knex.transaction(async (trx) => {
    const stateCountRow = await trx("state").count("id as count").first();
    if (!stateCountRow || Number(stateCountRow.count) === 0) {
      return;
    }

    const telangana = await trx("state")
      .whereRaw("UPPER(TRIM(name)) = 'TELANGANA'")
      .first();
    const ladakh = await trx("state")
      .whereRaw("UPPER(TRIM(name)) = 'LADAKH'")
      .first();

    // 1. Revert moved districts and active master records back to original state IDs
    if (telangana) {
      await trx("city")
        .whereIn("id", TELANGANA_CITY_IDS)
        .where({ state_id: telangana.id })
        .update({ state_id: 1, updated_at: trx.fn.now() });

      for (const tbl of ACTIVE_MASTER_TABLES) {
        if (await trx.schema.hasTable(tbl)) {
          await trx.raw(
            `UPDATE ?? SET state_id = 1 WHERE state_id = ? AND city_id IN (${TELANGANA_CITY_IDS.map(() => "?").join(",")})`,
            [tbl, telangana.id, ...TELANGANA_CITY_IDS]
          );
        }
      }
    }

    if (ladakh) {
      await trx("city")
        .whereIn("id", LADAKH_CITY_IDS)
        .where({ state_id: ladakh.id })
        .update({ state_id: 8, updated_at: trx.fn.now() });

      for (const tbl of ACTIVE_MASTER_TABLES) {
        if (await trx.schema.hasTable(tbl)) {
          await trx.raw(
            `UPDATE ?? SET state_id = 8 WHERE state_id = ? AND city_id IN (${LADAKH_CITY_IDS.map(() => "?").join(",")})`,
            [tbl, ladakh.id, ...LADAKH_CITY_IDS]
          );
        }
      }
    }

    // 2. Remove newly inserted cities if no foreign keys reference them
    for (const entry of NEW_CITIES) {
      const targetStateId =
        entry.stateKey === "TELANGANA"
          ? telangana?.id
          : entry.stateKey === "LADAKH"
            ? ladakh?.id
            : entry.stateKey;

      if (!targetStateId) continue;

      const cityRow = await trx("city")
        .where({ state_id: targetStateId })
        .whereRaw("UPPER(TRIM(name)) = ?", [entry.name.toUpperCase()])
        .first();

      if (cityRow && !(await isCityReferenced(trx, cityRow.id))) {
        await trx("city").where({ id: cityRow.id }).del();
      }
    }

    // 3. Revert city names
    for (const { id, oldName, newName } of CITY_NAME_UPDATES) {
      await trx("city")
        .where({ id })
        .whereRaw("UPPER(TRIM(name)) = ?", [newName.toUpperCase()])
        .update({ name: oldName, updated_at: trx.fn.now() });
    }

    // 4. Reactivate DAMAN & DIU (29) and restore Diu & Daman cities back to 29
    const oldDamanState = await trx("state").where({ id: 29 }).first();
    if (oldDamanState) {
      await trx.raw("UPDATE state SET is_active = true, updated_at = NOW() WHERE id = ?", [29]);

      await trx.raw(
        `UPDATE city SET state_id = 29, updated_at = NOW() WHERE state_id = 30 AND id IN (${DAMAN_DIU_CITY_IDS.map(() => "?").join(",")})`,
        DAMAN_DIU_CITY_IDS
      );
    }

    // 5. Remove Telangana & Ladakh states only if completely unreferenced
    if (telangana && !(await isStateReferenced(trx, telangana.id))) {
      await trx("state").where({ id: telangana.id }).del();
    }
    if (ladakh && !(await isStateReferenced(trx, ladakh.id))) {
      await trx("state").where({ id: ladakh.id }).del();
    }

    // 6. Revert state names
    for (const { id, oldName, newName } of STATE_NAME_UPDATES) {
      await trx("state")
        .where({ id })
        .whereRaw("UPPER(TRIM(name)) = ?", [newName.toUpperCase()])
        .update({ name: oldName, updated_at: trx.fn.now() });
    }

    await syncSequences(trx);
  });
};
