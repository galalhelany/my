// Front glass and titanium rails around a 440 × 956 design. The supplied
// Safari display already draws the black sensor island and gesture line.
export function smartphone(display) {
  const body = document.createElementNS(display.namespaceURI,'g');
  body.innerHTML = `
    <defs>
      <linearGradient id="rail" x2=".96" y2=".36">
        <stop stop-color="#393b3d"/><stop offset=".04" stop-color="#eeefed"/>
        <stop offset=".16" stop-color="#93979a"/><stop offset=".34" stop-color="#e6e7e9"/>
        <stop offset=".57" stop-color="#656666"/><stop offset=".88" stop-color="#d4d6d9"/>
        <stop offset=".97" stop-color="#fafafa"/><stop offset="1" stop-color="#5f6264"/>
      </linearGradient>
      <linearGradient id="keys" x2="0" y2="1">
        <stop stop-color="#333538"/><stop offset=".06" stop-color="#c5c5c4"/>
        <stop offset=".96" stop-color="#828181"/><stop offset="1" stop-color="#292a2c"/>
      </linearGradient>
      <clipPath id="glass"><rect width="440" height="956" rx="56"/></clipPath>
    </defs>
    <ellipse cx="234" cy="977" rx="340" ry="48" opacity=".52" fill="url(#shade)"/>
    <ellipse cx="220" cy="973" rx="237" ry="13" fill="url(#shade)"/>
    <ellipse cx="220" cy="972" rx="197" ry="6" fill="url(#shade)"/>
    <g fill="url(#keys)" stroke="#525357" stroke-width="1">
      <rect x="-21" y="166" width="8" height="40" rx="3"/>
      <rect x="-21" y="236" width="8" height="74" rx="3"/>
      <rect x="-21" y="330" width="8" height="74" rx="3"/>
      <rect x="453" y="276" width="8" height="118" rx="3"/>
    </g>
    <rect x="-17" y="-17" width="474" height="990" rx="73" fill="url(#rail)" stroke="#3b3c3f" stroke-width="1.8"/>
    <rect x="-13" y="-13" width="466" height="982" rx="69" fill="#09090b" stroke="#282828" stroke-width="2"/>
    <rect x="-10" y="-10" width="460" height="976" rx="66" fill="none" stroke="#333336" stroke-width=".9"/>
    <rect x="178" y="-10" width="84" height="2.7" rx="1.3" fill="#222326"/>
    <g clip-path="url(#glass)"></g>
    <circle cx="262" cy="29.5" r="8" fill="url(#lens)" opacity=".76"/>
    <circle cx="264" cy="28" r="1.3" fill="#6e80ac" opacity=".6"/>`;
  body.querySelector('[clip-path]').append(display);
  return body;
}
