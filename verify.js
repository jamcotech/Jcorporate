const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const heroSection = html.substring(html.indexOf('<section id="home"'), html.indexOf('<!-- ================= 4. DEDICATED CLIENTS'));
console.log('1. Clients image in Hero:', heroSection.includes('clients-group.webp'));

const clientsSection = html.substring(html.indexOf('<section id="clients-section"'), html.indexOf('<!-- ================= 5. WHY CHOOSE US'));
console.log('2. Clients image in dedicated clients section:', clientsSection.includes('clients-group.webp'));

const footerSection = html.substring(html.indexOf('<footer'));
console.log('3. Footer background color #63482A:', footerSection.includes('#63482A'));
console.log('4. Bottom bar background color #0C0906:', footerSection.includes('#0C0906'));
console.log('5. Hero slider container present:', heroSection.includes('id="hero-slider-container"'));
console.log('6. Hero slides count:', (heroSection.match(/class="[^"]*\bhero-slide\b[^"]*"/g) || []).length);
console.log('6a. Tailored Uniforms removed from Hero:', !heroSection.includes('Tailored Uniforms'));
console.log('6b. Bulk Office Stationery present in Hero:', heroSection.includes('Bulk Office Stationery'));
console.log('7. Hero slider dots count:', (heroSection.match(/class="[^"]*\bhero-slider-dot\b[^"]*"/g) || []).length);
console.log('8. Hero slider JS controller present:', html.includes('showHeroSlide'));
console.log('9. Total index.html size:', html.length, 'bytes');

// Font Style checks
console.log('10. Outfit Font imported:', html.includes('family=Outfit'));
console.log('11. Plus Jakarta Sans Font imported:', html.includes('family=Plus+Jakarta+Sans'));
console.log('12. Heading font rule configured:', html.includes("font-family: 'Outfit'"));

// SEO Checks
console.log('13. SEO Title optimized:', html.includes('JAMCO – Trusted Corporate Vendor | B2B Procurement'));
console.log('14. Meta Description & Keywords present:', html.includes('name="description"') && html.includes('name="keywords"'));
console.log('15. Canonical link present:', html.includes('rel="canonical"') && html.includes('https://jamco.pk/'));
console.log('16. Open Graph & Twitter Cards present:', html.includes('property="og:title"') && html.includes('name="twitter:card"'));
console.log('17. Geo/Local SEO tags present:', html.includes('name="geo.region"') && html.includes('Karachi'));

// JSON-LD Structured Data Schema Checks
const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
let jsonLdParsed = false;
let hasLocalBusiness = false;
let hasFaqPage = false;
if (jsonLdMatch) {
  try {
    const data = JSON.parse(jsonLdMatch[1]);
    jsonLdParsed = true;
    hasLocalBusiness = data['@graph'].some(e => e['@type'] && e['@type'].includes('LocalBusiness'));
    hasFaqPage = data['@graph'].some(e => e['@type'] === 'FAQPage' && e.mainEntity.length >= 4);
  } catch(e) {
    console.error('JSON-LD parse error:', e.message);
  }
}
console.log('18. JSON-LD Schema valid JSON:', jsonLdParsed);
console.log('19. Schema includes LocalBusiness/Corporation:', hasLocalBusiness);
console.log('20. Schema includes FAQPage with rich snippets:', hasFaqPage);

// Mobile Friendly checks
console.log('21. Viewport fit (overflow-x hidden):', html.includes('overflow-x: hidden'));
console.log('22. Mobile Quick Actions Bar present:', html.includes('Mobile Quick Actions'));
console.log('23. Form inputs use 16px mobile font (no-zoom):', html.includes('text-base sm:text-sm') && html.includes('text-base sm:text-xs'));

// Favicon checks
console.log('24. Favicon SVG & PNG linked in head:', html.includes('rel="icon" type="image/svg+xml"') && html.includes('favicon.svg') && html.includes('favicon.png'));
console.log('25. Favicon files physically exist:', fs.existsSync('favicon.svg') && fs.existsSync('favicon.png'));
const svgText = fs.readFileSync('favicon.svg', 'utf8');
console.log('28. Favicon background is white (#FFFFFF):', svgText.includes('fill="#FFFFFF"'));

// Font weight softness checks (No heavy bold / extrabold / black)
const hasExtrabold = html.includes('font-extrabold');
const hasBlack = html.includes('font-black');
console.log('26. Font style softened (no font-extrabold/font-black):', !hasExtrabold && !hasBlack);
console.log('27. Heading CSS explicitly set to semi-bold (600):', html.includes('font-weight: 600'));

// Mobile Services Redesign Checks
const servicesSection = html.substring(html.indexOf('<section id="services"'), html.indexOf('<!-- ================= 7. B2B RFQ QUOTATION ESTIMATOR'));
const mobileGridPresent = servicesSection.includes('grid grid-cols-2 sm:grid-cols-3 lg:hidden');
const mobileTabButtonsCount = (servicesSection.match(/class="[^"]*\bjamco-tab-btn\b[^"]*"/g) || []).length;
const nextPrevButtonsPresent = servicesSection.includes('nextServiceTab()') && servicesSection.includes('prevServiceTab()');
const jsHasNextPrev = html.includes('function nextServiceTab()') && html.includes('function prevServiceTab()');

console.log('29. Mobile 2-Column Services Selector Grid present:', mobileGridPresent);
console.log('30. Total service tab buttons (Mobile 6 + Desktop 6 = 12):', mobileTabButtonsCount === 12);
console.log('31. Next/Previous quick navigation buttons present in tabs:', nextPrevButtonsPresent);
console.log('32. JS nextServiceTab and prevServiceTab functions implemented:', jsHasNextPrev);


