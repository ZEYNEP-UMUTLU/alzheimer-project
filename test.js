async function startManualTest() {
  const res = await fetch('/api/profile');
  if(!res.ok){
    document.getElementById('questions').innerHTML = '<div class="alert alert-warning">Profil verisi alınamadı.</div>';
    return;
  }
  const profile = await res.json();

  const questions = [];
  if (profile.age) {
    questions.push({
      q: 'Kaç yaşındasınız?',
      type: 'text',
      answer: String(profile.age)
    });
  }
  if (profile.maiden_name) {
    questions.push({
      q: 'Kızlık soyadınız nedir?',
      type: 'text',
      answer: profile.maiden_name.toLowerCase()
    });
  }
  if (profile.spouse_name) {
    questions.push({
      q: "Eşinizin adı nedir?",
      type: 'text',
      answer: profile.spouse_name.toLowerCase()
    });
  }
  if (profile.spouse_age) {
    questions.push({
      q: "Eşinizin yaşı kaçtır?",
      type: 'text',
      answer: String(profile.spouse_age)
    });
  }
  if (profile.city) {
    questions.push({
      q: "Hangi şehirde yaşıyorsunuz?",
      type: 'text',
      answer: profile.city.toLowerCase()
    });
  }
  if (profile.children && profile.children.length) {
    const ch = profile.children[0];
    questions.push({
      q: "Çocuklarınızdan birinin adı nedir?",
      type: 'text',
      answer: ch.toLowerCase()
    });
  }
  if (profile.grandchildren && profile.grandchildren.length) {
    const g = profile.grandchildren[0];
    questions.push({
      q: "Torunlarınızdan birinin adı nedir?",
      type: 'text',
      answer: g.toLowerCase()
    });
  }

  const qContainer = document.getElementById('questions');
  qContainer.innerHTML = '';

  if(questions.length === 0){
    qContainer.innerHTML = '<div class="alert alert-info">Test oluşturmak için yeterli profil bilgisi yok.</div>';
    return;
  }

  questions.forEach((qt, idx) => {
    const div = document.createElement('div');
    div.className = 'mb-3';
    div.innerHTML = `<label class="form-label">${idx+1}. ${qt.q}</label>
                     <input data-ans="${qt.answer}" class="form-control manual-ans" />`;
    qContainer.appendChild(div);
  });

  document.getElementById('submit-test').onclick = async () => {
    let correct = 0;
    const inputs = document.querySelectorAll('.manual-ans');
    inputs.forEach(inp => {
      const expected = (inp.dataset.ans || '').toLowerCase().trim();
      const given = (inp.value || '').toLowerCase().trim();
      if (expected && given && expected === given) correct++;
    });
    const total = inputs.length || 1;
    const score = Math.round((correct / total) * 100 * 10) / 10;
    await fetch('/submit_test', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({score})
    });
    const resultDiv = document.getElementById('result');
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `<div class="alert alert-info">Test tamamlandı. Skorunuz: <strong>${score}</strong></div>
      <a class="btn btn-primary" href="/index">Ana sayfaya dön</a>`;
  };
}
