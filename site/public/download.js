// 다운로드 페이지 동작. 빌드 과정 없이 브라우저가 그대로 읽는다.

/**
 * 접속한 기기를 알아낸다. 'windows' | 'mac' | 'mobile' | 'other'
 * iPad는 데스크톱 Mac과 같은 이름을 보내므로 터치 지원 여부로 한 번 더 가린다(Mac 컴퓨터는 0).
 */
export function detectDevice({ userAgent = '', platform = '', maxTouchPoints = 0 } = {}) {
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent)) return 'mobile';
  const looksLikeMac = /Macintosh|Mac OS X/i.test(userAgent) || /^Mac/i.test(platform);
  if (looksLikeMac && maxTouchPoints > 0) return 'mobile';
  if (/Windows/i.test(userAgent) || /^Win/i.test(platform)) return 'windows';
  if (looksLikeMac) return 'mac';
  return 'other';
}

export function isHttpsUrl(value) {
  if (typeof value !== 'string' || value === '') return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

const text = (value) => (typeof value === 'string' ? value : '');

/** release.json을 화면에 쓸 값으로 바꾼다. https가 아닌 주소는 없는 것으로 친다. */
export function parseRelease(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const version = text(data.version);
  const platformOf = (key) => {
    const item = data[key] && typeof data[key] === 'object' ? data[key] : {};
    const url = isHttpsUrl(item.url) ? item.url : '';
    return {
      ready: url !== '',
      url,
      size: text(item.size),
      requires: text(item.requires),
      signed: item.signed === true,
    };
  };
  return { version, windows: platformOf('windows'), mac: platformOf('mac') };
}

/** 버튼 위에 보여 줄 한 줄 */
export function describe(version, item) {
  if (!item.ready) return item.requires ? `준비 중이에요 · ${item.requires}` : '준비 중이에요';
  return [version && `버전 ${version}`, item.size, item.requires].filter(Boolean).join(' · ');
}

function selectTab(os, { focus = false } = {}) {
  for (const tab of document.querySelectorAll('[role="tab"]')) {
    const selected = tab.dataset.os === os;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    if (selected && focus) tab.focus();
  }
}

function setupTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab.dataset.os));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      selectTab(tabs[(index + step + tabs.length) % tabs.length].dataset.os, { focus: true });
    });
  });
}

function render(release, device) {
  for (const os of ['windows', 'mac']) {
    const item = release[os];
    const card = document.querySelector(`[data-download="${os}"]`);
    const button = card.querySelector('a');
    card.querySelector('.meta').textContent = describe(release.version, item);
    card.querySelector('.mine').hidden = device !== os;
    card.querySelector('.trial').hidden = !item.ready || item.signed;
    if (item.ready) {
      button.href = item.url;
      button.removeAttribute('aria-disabled');
      button.querySelector('.label').textContent = button.dataset.label;
    } else {
      button.removeAttribute('href');
      button.setAttribute('aria-disabled', 'true');
      button.querySelector('.label').textContent = '준비 중이에요';
    }
  }
}

async function start() {
  const device = detectDevice({
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
  });
  setupTabs();
  selectTab(device === 'mac' ? 'mac' : 'windows');
  document.getElementById('mobile').hidden = device !== 'mobile';

  for (const os of ['windows', 'mac']) {
    document
      .querySelector(`[data-download="${os}"] a`)
      .addEventListener('click', () => selectTab(os));
  }

  const copy = document.getElementById('copy-address');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      copy.textContent = '주소를 복사했어요';
    } catch {
      copy.textContent = location.href;
    }
  });

  let release = parseRelease(null);
  try {
    const response = await fetch('release.json', { cache: 'no-store' });
    if (response.ok) release = parseRelease(await response.json());
  } catch {
    // 정보를 못 읽어도 버튼은 '준비 중'으로 두면 되므로 따로 알리지 않는다.
  }
  render(release, device);
}

if (typeof document !== 'undefined') start();
