const fs = require('fs');
const dir = 'C:/Users/程国栋/Desktop/new-chat/figma/';
const out = 'C:/Users/程国栋/Desktop/new-chat/figma-import/';
fs.mkdirSync(out, { recursive: true });
const names = ['00-HOME', '01-GAMES', '02-STACK', '03-DEVLOG', '04-ABOUT', '05-SHIP'];
for (let i = 0; i < 6; i++) {
  const b = fs.readFileSync(dir + 's' + i + '.png').toString('base64');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1440" height="900" viewBox="0 0 1440 900">'
    + '<image width="1440" height="900" preserveAspectRatio="none" xlink:href="data:image/png;base64,' + b + '"/>'
    + '</svg>';
  fs.writeFileSync(out + names[i] + '.svg', svg);
  console.log(names[i], Math.round(svg.length / 1024) + 'KB');
}
