const fs = require('fs');
const path = require('path');

const replacements = [
  { from: /Subjects/g, to: 'Courses' },
  { from: /Subject/g, to: 'Course' },
  { from: /subjects/g, to: 'courses' },
  { from: /subject/g, to: 'course' },
  { from: /Sections/g, to: 'Weeks' },
  { from: /Section/g, to: 'Week' },
  { from: /sections/g, to: 'weeks' },
  { from: /section/g, to: 'week' },
  { from: /Videos/g, to: 'Lectures' },
  { from: /Video/g, to: 'Lecture' },
  { from: /videos/g, to: 'lectures' },
  { from: /video/g, to: 'lecture' }
];

function processDirectory(directory) {
  const files = fs.readdirSync(directory);
  
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (file.match(/\.(js|jsx|ts|tsx|sql|json|css|html)$/)) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let newContent = content;
      
      for (const replace of replacements) {
        newContent = newContent.replace(replace.from, replace.to);
      }
      
      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent, 'utf8');
        console.log(`Updated content: ${fullPath}`);
      }
    }
  }
}

function renameFilesAndDirs(directory) {
  const files = fs.readdirSync(directory);
  
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);
    
    let newName = file;
    for (const replace of replacements) {
      newName = newName.replace(replace.from, replace.to);
    }
    
    const newPath = path.join(directory, newName);
    
    if (fullPath !== newPath) {
      fs.renameSync(fullPath, newPath);
      console.log(`Renamed: ${fullPath} -> ${newPath}`);
      if (stat.isDirectory()) {
         renameFilesAndDirs(newPath);
      } else {
         // file renamed, check if we need to continue? No, recursively done later.
      }
    } else if (stat.isDirectory()) {
      renameFilesAndDirs(fullPath);
    }
  }
}

const rootDir = __dirname;
console.log('Replacing content...');
processDirectory(path.join(rootDir, 'backend'));
processDirectory(path.join(rootDir, 'frontend'));
console.log('Renaming files...');
renameFilesAndDirs(path.join(rootDir, 'backend'));
renameFilesAndDirs(path.join(rootDir, 'frontend'));
console.log('Done!');
