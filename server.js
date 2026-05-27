// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const multer = require('multer');
// const path = require('path');
// const fs = require('fs');
// const { v4: uuidv4 } = require('uuid');

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Uploads directory
// const uploadsDir = path.join(__dirname, 'uploads');
// if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
// app.use('/uploads', express.static(uploadsDir));

// // ─── MongoDB ─────────────────────────────────────────────────────────────────
// const DB_USER = 'congratulations';
// const DB_PASS = '70VwfjFaxNLheNh3';
// const MONGO_URI = `mongodb+srv://${DB_USER}:${DB_PASS}@cluster0.khtuk.mongodb.net/?retryWrites=true&w=majority`;

// mongoose.connect(MONGO_URI)
//   .then(() => console.log('✅ MongoDB connected'))
//   .catch(err => console.error('MongoDB error:', err));

// // ─── SCHEMAS ──────────────────────────────────────────────────────────────────
// const MemorySchema = new mongoose.Schema({
//   title: String,
//   story: String,
//   images: [String],
//   collageLayout: String,
//   date: { type: Date, default: Date.now },
//   order: { type: Number, default: 0 }
// });

// const ReelSchema = new mongoose.Schema({
//   type: { type: String, enum: ['link', 'upload'], required: true },
//   url: String,          // for YouTube / Instagram / Facebook links
//   platform: String,     // 'youtube' | 'instagram' | 'facebook' | 'other'
//   filename: String,     // for uploaded videos
//   title: String,
//   caption: String,
//   date: { type: Date, default: Date.now }
// });

// const MusicSchema = new mongoose.Schema({
//   title: String,
//   youtubeUrl: String,
//   startSec: { type: Number, default: 0 },
//   endSec: Number,
//   order: { type: Number, default: 0 }
// });

// const Memory = mongoose.model('Memory', MemorySchema);
// const Reel = mongoose.model('Reel', ReelSchema);
// const Music = mongoose.model('Music', MusicSchema);

// // ─── MULTER ───────────────────────────────────────────────────────────────────
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => cb(null, uploadsDir),
//   filename: (req, file, cb) => {
//     const ext = path.extname(file.originalname);
//     cb(null, uuidv4() + ext);
//   }
// });
// const upload = multer({ storage, limits: { fileSize: 500 * 1024 * 1024 } }); // 500 MB

// // ─── MEMORY ROUTES ────────────────────────────────────────────────────────────
// app.get('/api/memories', async (req, res) => {
//   try {
//     const memories = await Memory.find().sort({ order: 1, date: 1 });
//     res.json(memories);
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// app.post('/api/memories', upload.array('images', 10), async (req, res) => {
//   try {
//     const { title, story, collageLayout, order } = req.body;
//     const images = req.files ? req.files.map(f => f.filename) : [];
//     const memory = new Memory({ title, story, images, collageLayout: collageLayout || 'auto', order: order || 0 });
//     await memory.save();
//     res.json(memory);
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// app.put('/api/memories/:id', upload.array('images', 10), async (req, res) => {
//   try {
//     const { title, story, collageLayout, order } = req.body;
//     const updates = { title, story, collageLayout, order };
//     if (req.files && req.files.length > 0) updates.images = req.files.map(f => f.filename);
//     const memory = await Memory.findByIdAndUpdate(req.params.id, updates, { new: true });
//     res.json(memory);
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// app.delete('/api/memories/:id', async (req, res) => {
//   try {
//     const memory = await Memory.findByIdAndDelete(req.params.id);
//     if (memory?.images) {
//       memory.images.forEach(img => {
//         const fp = path.join(uploadsDir, img);
//         if (fs.existsSync(fp)) fs.unlinkSync(fp);
//       });
//     }
//     res.json({ success: true });
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// // ─── REEL ROUTES ──────────────────────────────────────────────────────────────
// app.get('/api/reels', async (req, res) => {
//   try {
//     const reels = await Reel.find().sort({ date: -1 });
//     res.json(reels);
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// // Add a link reel (YouTube / Instagram / Facebook / any URL)
// app.post('/api/reels/link', async (req, res) => {
//   try {
//     const { url, title, caption } = req.body;
//     if (!url) return res.status(400).json({ error: 'URL required' });

//     let platform = 'other';
//     if (/youtube\.com|youtu\.be/.test(url)) platform = 'youtube';
//     else if (/instagram\.com/.test(url)) platform = 'instagram';
//     else if (/facebook\.com|fb\.watch/.test(url)) platform = 'facebook';

//     const reel = new Reel({ type: 'link', url, platform, title, caption });
//     await reel.save();
//     res.json(reel);
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// // Upload a video file
// app.post('/api/reels/upload', upload.single('video'), async (req, res) => {
//   try {
//     const { title, caption } = req.body;
//     if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
//     const reel = new Reel({ type: 'upload', filename: req.file.filename, platform: 'upload', title, caption });
//     await reel.save();
//     res.json(reel);
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// app.delete('/api/reels/:id', async (req, res) => {
//   try {
//     const reel = await Reel.findByIdAndDelete(req.params.id);
//     if (reel?.filename) {
//       const fp = path.join(uploadsDir, reel.filename);
//       if (fs.existsSync(fp)) fs.unlinkSync(fp);
//     }
//     res.json({ success: true });
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// // ─── MUSIC ROUTES ─────────────────────────────────────────────────────────────
// app.get('/api/music', async (req, res) => {
//   try {
//     const tracks = await Music.find().sort({ order: 1 });
//     res.json(tracks);
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// app.post('/api/music', async (req, res) => {
//   try {
//     const { title, youtubeUrl, startSec, endSec, order } = req.body;
//     const track = new Music({ title, youtubeUrl, startSec, endSec, order });
//     await track.save();
//     res.json(track);
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// // Allow renaming / updating a track
// app.put('/api/music/:id', async (req, res) => {
//   try {
//     const track = await Music.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     res.json(track);
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// app.delete('/api/music/:id', async (req, res) => {
//   try {
//     await Music.findByIdAndDelete(req.params.id);
//     res.json({ success: true });
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// // Delete ALL music so user can reseed fresh
// app.delete('/api/music', async (req, res) => {
//   try {
//     await Music.deleteMany({});
//     res.json({ success: true });
//   } catch (e) { res.status(500).json({ error: e.message }); }
// });

// // ─── SEED MUSIC ───────────────────────────────────────────────────────────────
// app.get('/api/music/reseed', async (req, res) => {
//   await Music.deleteMany({});
//   await seedMusic();
//   res.json({ success: true, message: 'Music reseeded!' });
// });
// async function seedMusic() {
//   const count = await Music.countDocuments();
//   if (count === 0) {
//     const tracks = [
//       { title: 'Jhol', youtubeUrl: 'https://www.youtube.com/watch?v=BWczaSneA0Q', startSec: 101, endSec: 153, order: 1 },
//       { title: 'Tera Ban Jaunga', youtubeUrl: 'https://www.youtube.com/watch?v=AlThHncDnHE', startSec: 0, order: 2 },
//       { title: 'Kudmayi x Madhaniya', youtubeUrl: 'https://youtu.be/_yChYkbrPsw?si=XaRMxujfQ46V8Ncu', startSec: 0, order: 3 },
//       { title: 'Tujhe Kitna Chahein Aur', youtubeUrl: 'https://www.youtube.com/watch?v=-LQ9V45P634', startSec: 0, order: 4 },
//       { title: 'Mere Dil Mein', youtubeUrl: 'https://www.youtube.com/watch?v=grsaz65N3HQ', startSec: 0, order: 5 },
//     ];
//     await Music.insertMany(tracks);
//     console.log('🎵 Seeded default music tracks');
//   }
// }
// mongoose.connection.once('open', seedMusic);

// // ─── SERVE REACT BUILD ────────────────────────────────────────────────────────
// const frontendBuild = path.join(__dirname, '../frontend/build');
// app.use(express.static(frontendBuild));
// app.get('/{*splat}', (req, res) => {
//   res.sendFile(path.join(frontendBuild, 'index.html'));
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));


const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// MongoDB
const DB_USER = 'congratulations';
const DB_PASS = '70VwfjFaxNLheNh3';
const MONGO_URI = `mongodb+srv://${DB_USER}:${DB_PASS}@cluster0.khtuk.mongodb.net/graduation?retryWrites=true&w=majority`;
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

// Schemas
const MemorySchema = new mongoose.Schema({
  title: String, story: String, images: [String], collageLayout: String,
  date: { type: Date, default: Date.now }, order: { type: Number, default: 0 }
});
const ReelSchema = new mongoose.Schema({
  type: { type: String, enum: ['link', 'upload'], required: true },
  url: String, platform: String, filename: String,
  title: String, caption: String, date: { type: Date, default: Date.now }
});
const MusicSchema = new mongoose.Schema({
  title: String, youtubeUrl: String,
  startSec: { type: Number, default: 0 }, endSec: Number,
  order: { type: Number, default: 0 }
});

const Memory = mongoose.model('Memory', MemorySchema);
const Reel = mongoose.model('Reel', ReelSchema);
const Music = mongoose.model('Music', MusicSchema);

// Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, uuidv4() + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 500 * 1024 * 1024 } });

// ── Memory routes ──────────────────────────────────────────────────────────────
app.get('/api/memories', async (req, res) => {
  try { res.json(await Memory.find().sort({ order: 1, date: 1 })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/memories', upload.array('images', 10), async (req, res) => {
  try {
    const { title, story, collageLayout, order } = req.body;
    const images = req.files ? req.files.map(f => f.filename) : [];
    res.json(await new Memory({ title, story, images, collageLayout: collageLayout || 'auto', order: order || 0 }).save());
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.put('/api/memories/:id', upload.array('images', 10), async (req, res) => {
  try {
    const updates = { title: req.body.title, story: req.body.story, collageLayout: req.body.collageLayout, order: req.body.order };
    if (req.files?.length > 0) updates.images = req.files.map(f => f.filename);
    res.json(await Memory.findByIdAndUpdate(req.params.id, updates, { new: true }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/memories/:id', async (req, res) => {
  try {
    const m = await Memory.findByIdAndDelete(req.params.id);
    m?.images?.forEach(img => { const fp = path.join(uploadsDir, img); if (fs.existsSync(fp)) fs.unlinkSync(fp); });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Reel routes ────────────────────────────────────────────────────────────────
app.get('/api/reels', async (req, res) => {
  try { res.json(await Reel.find().sort({ date: -1 })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/reels/link', async (req, res) => {
  try {
    const { url, title, caption } = req.body;
    if (!url) return res.status(400).json({ error: 'URL required' });
    let platform = 'other';
    if (/youtube\.com|youtu\.be/.test(url)) platform = 'youtube';
    else if (/instagram\.com/.test(url)) platform = 'instagram';
    else if (/facebook\.com|fb\.watch/.test(url)) platform = 'facebook';
    res.json(await new Reel({ type: 'link', url, platform, title, caption }).save());
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/reels/upload', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json(await new Reel({ type: 'upload', filename: req.file.filename, platform: 'upload', title: req.body.title, caption: req.body.caption }).save());
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/reels/:id', async (req, res) => {
  try {
    const r = await Reel.findByIdAndDelete(req.params.id);
    if (r?.filename) { const fp = path.join(uploadsDir, r.filename); if (fs.existsSync(fp)) fs.unlinkSync(fp); }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Music routes ───────────────────────────────────────────────────────────────
app.get('/api/music', async (req, res) => {
  try { res.json(await Music.find().sort({ order: 1 })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/music', async (req, res) => {
  try {
    const { title, youtubeUrl, startSec, endSec, order } = req.body;
    res.json(await new Music({ title, youtubeUrl, startSec, endSec, order }).save());
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.put('/api/music/:id', async (req, res) => {
  try { res.json(await Music.findByIdAndUpdate(req.params.id, req.body, { new: true })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/music/:id', async (req, res) => {
  try { await Music.findByIdAndDelete(req.params.id); res.json({ success: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/music', async (req, res) => {
  try { await Music.deleteMany({}); res.json({ success: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Seed data ──────────────────────────────────────────────────────────────────
// NOTE: Jhol = youtu.be/_yChYkbrPsw  |  Kudmayi x Madhaniya = same link (update below if different)
const DEFAULT_TRACKS = [
  { title: 'Jhol', youtubeUrl: 'https://youtu.be/BWczaSneA0Q?si=_eXFyta5mZJmfQNq', startSec: 101, endSec: 153, order: 1 },
  { title: 'Meri Zindagi Hai Tu', youtubeUrl: 'https://www.youtube.com/watch?v=AlThHncDnHE', startSec: 0, order: 2 },
  { title: 'Kudmayi x Madhaniy', youtubeUrl: 'https://www.youtube.com/watch?v=_yChYkbrPsw', startSec: 0, order: 3 },
  { title: 'T Miss You', youtubeUrl: 'https://www.youtube.com/watch?v=-LQ9V45P634', startSec: 0, order: 4 },
  { title: '10 e 10', youtubeUrl: 'https://www.youtube.com/watch?v=grsaz65N3HQ', startSec: 0, order: 5 },
];

// Force-reseed endpoint — wipes DB and inserts fresh. Visit once in browser.
app.get('/api/music/reseed', async (req, res) => {
  try {
    await Music.deleteMany({});
    await Music.insertMany(DEFAULT_TRACKS);
    const tracks = await Music.find().sort({ order: 1 });
    console.log('🎵 Force-reseeded music');
    res.json({ success: true, message: 'Reseeded! Refresh the frontend.', count: tracks.length, tracks });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

async function seedMusic() {
  const musicCount = await Music.countDocuments();
  const memoryCount = await Memory.countDocuments();
  const reelCount = await Reel.countDocuments();
  
  // Only auto-seed if the entire database is fresh (all collections empty)
  if (musicCount === 0 && memoryCount === 0 && reelCount === 0) {
    await Music.insertMany(DEFAULT_TRACKS);
    console.log('🎵 Fresh database detected. Seeded default music tracks');
  }
}
mongoose.connection.once('open', seedMusic);

// ── Serve React build ──────────────────────────────────────────────────────────
const frontendBuild = path.join(__dirname, '../frontend/build');
app.use(express.static(frontendBuild));
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(frontendBuild, 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));