import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const config = JSON.parse(await readFile('./admob-config.json', 'utf8'));

const plistPath = 'ios/App/App/Info.plist';
if (!existsSync(plistPath)) throw new Error('iOS platform is missing. Run: npx cap add ios');
if (!config.appId) throw new Error('AdMob App ID is missing from admob-config.json');
let plist = await readFile(plistPath, 'utf8');
const key = '<key>GADApplicationIdentifier</key>';
const value = `<string>${String(config.appId).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))}</string>`;
if (plist.includes(key)) {
  plist = plist.replace(/<key>GADApplicationIdentifier<\/key>\s*<string>[\s\S]*?<\/string>/, `${key}\n\t${value}`);
} else {
  plist = plist.replace('</dict>', `\t${key}\n\t${value}\n</dict>`);
}
await writeFile(plistPath, plist);
console.log('Configured the AdMob App ID in iOS Info.plist.');
