window.PORTAL_LOCALES_READY = (async () => {
  const base = new URL('../lang/', document.currentScript.src);
  const languages = ['ja', ...["en", "ar", "zh-Hans", "zh-Hant", "ko", "es", "eo"]];
  const output = {static:{}, cards:{}, languages};
  function parse(source) {
    const data = Object.create(null);
    const decode = value => value.replace(/\\([\\nrt=])/g, (_, c) => ({n:'\n',r:'\r',t:'\t'}[c] ?? c));
    for (const line of source.split(/\r?\n/)) {
      if (!line.trim() || /^\s*[#;]/.test(line)) continue;
      let i=0;
      for (;i<line.length;i++) {if(line[i]==='\\') i++; else if(line[i]==='=') break;}
      if(i===line.length) throw new Error('Invalid .lang entry');
      data[decode(line.slice(0,i))]=decode(line.slice(i+1));
    }
    return data;
  }
  await Promise.all(languages.map(async language => {
    const response = await fetch(new URL(language+'.lang?v=20261230-locales',base));
    if (!response.ok) {
      if (language === 'ja' || language === 'en') throw new Error('Could not load ' + language + '.lang');
      return;
    }
    for(const [key,value] of Object.entries(parse(await response.text()))) {
      if(key.startsWith('static.')) (output.static[key.slice(7)] ||= {})[language] = value;
      else if(key.startsWith('cards.')) (output.cards[language] ||= {})[key.slice(6)] = JSON.parse(value);
    }
  }));
  window.PORTAL_LOCALES=output;
  return output;
})();
