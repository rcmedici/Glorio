import fs from 'fs';
import path from 'path';

const filesToInclude = [
  'package.json',
  'index.html',
  'firestore.rules',
  'public/manifest.webmanifest',
  'public/sw.js',
  'server.ts',
  'src/types/glorio.ts',
  'src/lib/firebase.ts',
  'src/lib/repository.ts',
  'src/lib/globalSettings.ts',
  'src/lib/pushNotifications.ts',
  'src/main.tsx',
  'src/App.tsx',
  'src/components/common/AIMentorScreen.tsx',
  'src/components/common/InstallPromptBanner.tsx',
  'src/components/common/StatsScreen.tsx',
  'src/components/common/VoiceTextarea.tsx',
  'src/components/common/UsageHistoryScreen.tsx',
  'src/components/client/hub/HubScreen.tsx',
  'src/components/client/hub/LojaScreen.tsx',
  'src/components/client/hub/MensagensScreen.tsx',
  'src/components/client/hub/SessoesScreen.tsx',
  'src/components/client/journey/Stage2FundamentosScreen.tsx',
  'src/components/client/journey/TimelineBlocksScreen.tsx',
  'src/components/client/journey/Stage5FinalScreen.tsx',
  'src/components/client/journey/Stage3Assessment.tsx',
  'src/components/client/journey/EvolutionShareCard.tsx',
  'src/components/client/journey/JourneyHubScreen.tsx',
  'src/components/client/journey/BiblicalTrailScreen.tsx',
  'src/components/client/journey/WorksheetsHub.tsx',
  'src/components/client/today/TodayScreen.tsx',
  'src/components/client/today/TodayFloatingActions.tsx',
  'src/components/client/today/EmergencyBreathModal.tsx',
  'src/components/client/today/MomentModal.tsx',
  'src/components/mentor/settings/LinksTab.tsx',
  'src/components/mentor/settings/VideosTab.tsx',
  'src/components/mentor/settings/AIBaseTab.tsx',
  'src/components/mentor/settings/BiblicalTrailTab.tsx',
  'src/components/mentor/MentorGroupsManager.tsx',
  'src/components/mentor/SystemSettingsScreen.tsx',
  'src/components/mentor/MentorDashboard.tsx',
  'src/components/mentor/MentorUsersTable.tsx',
  'src/components/auth/ProfileSetupScreen.tsx',
  'src/components/auth/ProfileTrainingSchedule.tsx',
  'src/components/auth/TermsModal.tsx',
  'src/components/auth/AuthScreen.tsx',
  'src/components/auth/ProfileAlertsCard.tsx',
  'src/components/auth/ProfilePersonalCard.tsx'
];

let output = '';
for (const f of filesToInclude) {
  const fullPath = path.resolve(process.cwd(), f);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    output += `=== FILE: ${f} ===\n${content}\n\n`;
  }
}

fs.writeFileSync(path.resolve(process.cwd(), 'fontes_glorio.txt'), output, 'utf8');
console.log('fontes_glorio.txt generated successfully.');
