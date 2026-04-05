import 'dotenv/config';
import express from 'express';
import usersRouter from './routes/users.js';
import signaturesRouter from './routes/signatures.js';
import templatesRouter from './routes/templates.js';
import auditRouter from './routes/audit.js';
import uploadRouter from './routes/upload.js';
import galleryRouter from './routes/gallery.js';

const app = express();
app.use(express.json({ limit: '15mb' }));

app.use('/api/users', usersRouter);
app.use('/api/signatures', signaturesRouter);
app.use('/api/templates', templatesRouter);
app.use('/api/audit', auditRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/gallery', galleryRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SignSync backend running on http://localhost:${PORT}`));
