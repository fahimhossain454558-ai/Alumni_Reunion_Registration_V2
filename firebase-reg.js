// ===== Firebase config: Firebase Console > Project settings > Your apps (Web) theke copy kore boshan =====
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBfdLjeFFBwduFjEN6yJy-NhbH3KNCASRk",
  authDomain: "alumni-registration-ranking.firebaseapp.com",
  projectId: "alumni-registration-ranking",
  appId: "1:407703448038:web:95ba2823ecb51c2a650e27"
};
// ======================================================================================================

const FIREBASE_READY = !FIREBASE_CONFIG.apiKey.startsWith('PASTE');
firebase.initializeApp(FIREBASE_CONFIG);
const db = firebase.firestore();

// Bangla sonkha -> English (২০০১ ar 2001 ek-i batch hishabe gonona hobe)
const bnToEn = s => String(s).replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const batchLabel = b => bnToEn(b).trim().replace(/\s+/g, ' ');
const safeId = s => s.replace(/[^0-9A-Za-z]+/g, '-').replace(/^-|-$/g, '');

// Card Submit korle ekbar call hobe. Ekই Registration No. dubar gonona hoy na.
// return: 'saved' | 'exists' (age-i registered) | 'error'
async function saveRegistration({ name, batch, regNo }) {
  const label = batchLabel(batch), reg = safeId(bnToEn(regNo).trim()), bid = safeId(label);
  if (!FIREBASE_READY || !label || !reg || !bid) return 'error';
  const F = firebase.firestore.FieldValue;
  const wb = db.batch();
  wb.set(db.collection('registrations').doc(reg), {
    name: String(name).trim(), batch: label, regNo: reg, createdAt: F.serverTimestamp()
  });
  wb.set(db.collection('batches').doc(bid), {
    label, count: F.increment(1), lastAt: F.serverTimestamp()
  }, { merge: true });
  try { await wb.commit(); return 'saved'; }
  catch (e) { return e.code === 'permission-denied' ? 'exists' : 'error'; }
}
