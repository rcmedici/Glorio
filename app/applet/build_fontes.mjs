import fs from 'fs';
import path from 'path';

const filesToInclude = [
  'package.json',
  'firestore.rules',
  'src/types/glorio.ts',
  'src/lib/firebase.ts',
  'src/lib/repository.ts',
  'src/App.tsx',
  'src/components/client/journey/TimelineBlocksScreen.tsx',
  'src/components/client/today/TodayScreen.tsx',
  'src/components/client/today/EmergencyBreathModal.tsx',
  'src/components/client/hub/HubScreen.tsx',
  'src/components/client/hub/SessoesScreen.tsx',
  'src/components/mentor/MentorDashboard.tsx',
  'src/components/mentor/MentorUsersTable.tsx',
  'src/components/mentor/MentorGroupsManager.tsx',
  'src/components/auth/AuthScreen.tsx',
  'src/components/auth/ProfileSetupScreen.tsx'
];

let output = '';

for (const file of filesToInclude) {
  const filePath = path.resolve('/app/applet', file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    output += `\n==================================================\n`;
    output += `FILE: ${file}\n`;
    output += `==================================================\n\n`;
    output += content;
    output += `\n\n`;
  }
}

fs.writeFileSync(path.resolve('/app/applet', 'fontes_glorio.txt'), output, 'utf8');
console.log('fontes_glorio.txt successfully generated.');
