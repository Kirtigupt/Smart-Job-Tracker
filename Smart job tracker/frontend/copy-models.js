import fs from 'fs';
import path from 'path';

const srcDir = path.join(process.cwd(), 'node_modules', '@vladmandic', 'face-api', 'model');
const destDir = path.join(process.cwd(), 'public', 'models');

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

const files = fs.readdirSync(srcDir);
const requiredPrefixes = ['tiny_face_detector', 'face_expression_model', 'face_landmark_68_model'];

files.forEach(file => {
  if (requiredPrefixes.some(prefix => file.startsWith(prefix))) {
    fs.copyFileSync(path.join(srcDir, file), path.join(destDir, file));
    console.log(`Copied ${file}`);
  }
});

console.log('Models copied successfully!');
