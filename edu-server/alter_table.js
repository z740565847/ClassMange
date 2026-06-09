const pool = require('e:/project/ClassMange/edu-server/config/db');

async function alterTable() {
  try {
    const [result] = await pool.execute(
      'ALTER TABLE seat_arrangement ADD COLUMN config_json TEXT COMMENT "layout config json" AFTER col'
    );
    console.log('ALTER TABLE success:', JSON.stringify(result));
  } catch (e) {
    console.log('Error:', e.message);
  } finally {
    await pool.end();
  }
}

alterTable();
