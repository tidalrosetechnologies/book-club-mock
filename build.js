const fs = require('fs');

async function buildSite() {
  const apiUrl = 'https://script.google.com/macros/s/AKfycbzXD2Sx3KAQH2lRZ4RzOqAd7Zs3Pf122_bKQ3yeS0hwenSfiAWMg8Q8TE5WVXTQ9KrEhw/exec';

  console.log('Fetching data from Google Sheets...');
  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error(`Failed to fetch data: ${response.status} ${response.statusText}`);
  }

  const events = await response.json();
  console.log(`Found ${events.length} event(s).`);

  let html = fs.readFileSync('template.html', 'utf-8');

  let eventsHtml = '';

  if (events.length === 0) {
    eventsHtml = `
      <div class="empty-state">
        <span class="emoji">📖</span>
        <p>No upcoming sessions right now — check back soon!</p>
      </div>
    `;
  } else {
    events.forEach((event, index) => {
      // Parse the date string into month / day / year parts
      let month = '', day = '', year = '';
      try {
        const d = new Date(event.Date);
        if (!isNaN(d)) {
          month = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
          day   = d.getDate();
          year  = d.getFullYear();
        } else {
          // Fallback: show raw string
          month = event.Date;
        }
      } catch (_) {
        month = event.Date;
      }

      const delay = index * 0.1;

      eventsHtml += `
        <div class="event" style="animation-delay:${delay}s">
          <div class="event-date-block">
            <span class="month">${month}</span>
            <span class="day">${day || ''}</span>
            <span class="year">${year || ''}</span>
          </div>
          <div class="event-info">
            <div class="event-book">${event.Book || 'TBD'}</div>
            <div class="event-meta">
              <div class="event-meta-item">
                <span class="icon">📍</span>
                <span>${event.Location || 'TBD'}</span>
              </div>
              <div class="event-meta-item">
                <span class="icon">📅</span>
                <span>${event.Date || 'TBD'}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    });
  }

  html = html.replace('{{EVENTS_LIST}}', eventsHtml);

  if (!fs.existsSync('dist')) fs.mkdirSync('dist');
  fs.writeFileSync('dist/index.html', html);
  console.log('✅ Site successfully generated at dist/index.html');
}

buildSite().catch(err => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});