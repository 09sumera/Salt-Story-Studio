import type { KitchenVisual } from '@/data/kitchen-services';

export function KitchenArtwork({ visual }: { visual: KitchenVisual }) {
  switch (visual) {
    case 'identity':
      return (
        <div className="kitchen-art kitchen-art--identity" aria-hidden="true">
          <svg viewBox="0 0 240 190" fill="none"><path d="M21 148C43 17 211 17 218 78s-139 44-143 99 93 17 132-38"/><path d="M38 149c13-81 113-107 146-65s-91 33-101 88 55 18 91-21"/><path d="M58 143c9-42 49-66 78-47"/></svg>
          <span className="identity-glyph identity-glyph--one">S</span>
          <span className="identity-glyph identity-glyph--two">S</span>
          <span className="identity-word">salt</span>
          <span className="identity-index">IDENTITY / 01</span>
          <span className="identity-rule" />
        </div>
      );
    case 'social':
      return (
        <div className="kitchen-art kitchen-art--social" aria-hidden="true">
          <div className="social-post social-post--back"><span>THE<br/>GOOD<br/>THING</span><i /></div>
          <div className="social-post social-post--front"><small>STUDIO NOTES / 02</small><b>Make<br/><em>room</em><br/>for ideas.</b><i><span>✳</span></i></div>
          <div className="social-post social-post--edge"><small>03</small><span>STORY<br/>IN<br/>MOTION</span></div>
          <span className="social-post-index">POST / POST / POST</span>
        </div>
      );
    case 'content':
      return (
        <div className="kitchen-art kitchen-art--content" aria-hidden="true">
          <div className="content-frame content-frame--outer"><div className="content-frame content-frame--inner"><div className="content-scene"><span className="content-scene__sun"/><span className="content-scene__plane content-scene__plane--one"/><span className="content-scene__plane content-scene__plane--two"/><span className="content-scene__line"/></div><span className="content-crosshair content-crosshair--one"/><span className="content-crosshair content-crosshair--two"/></div></div>
          <svg className="content-camera" viewBox="0 0 240 160" fill="none"><path d="M35 48h39l16-22h59l17 22h39c7 0 12 6 12 13v69c0 7-5 12-12 12H35c-7 0-12-5-12-12V61c0-7 5-13 12-13Z"/><circle cx="122" cy="94" r="39"/><circle cx="122" cy="94" r="27"/><path d="M46 69h23m104-23h14"/></svg>
          <span className="content-focus">REC <i /></span>
          <span className="content-index">FRAME / 03</span>
        </div>
      );
    case 'graphic':
      return (
        <div className="kitchen-art kitchen-art--graphic" aria-hidden="true">
          <div className="graphic-poster graphic-poster--one"><small>FORM / 04</small><b>PLAY<br/><i>with</i><br/>TYPE</b><span /></div>
          <div className="graphic-poster graphic-poster--two"><small>THE SHAPE OF</small><b>an<br/>idea</b><i>is never<br/>just one thing.</i></div>
          <div className="graphic-poster graphic-poster--three"><span>✳</span><b>LOOK<br/>CLOSER</b><small>DESIGN STUDY</small></div>
          <span className="graphic-index">PRINT / PIXEL / PLAY</span>
        </div>
      );
    case 'digital':
      return (
        <div className="kitchen-art kitchen-art--digital" aria-hidden="true">
          <div className="digital-browser"><div className="digital-browser__bar"><i/><i/><i/><span>salt.studio /</span></div><div className="digital-browser__page"><small>A GOOD PLACE TO BEGIN</small><b>Make<br/>yourself<br/><em>known.</em></b><span>Explore the story <i>↗</i></span><div className="digital-browser__shape"><i/><i/><i/></div></div></div>
          <div className="digital-phone"><div className="digital-phone__speaker"/><small>SALT / 05</small><b>Every<br/>screen<br/>has a<br/><em>story.</em></b><span>Scroll to discover&nbsp; ↓</span></div>
          <span className="digital-index">RESPONSIVE / 05</span>
        </div>
      );
    case 'performance':
      return (
        <div className="kitchen-art kitchen-art--performance" aria-hidden="true">
          <svg viewBox="0 0 320 240" fill="none" className="performance-network">
            <path className="network-line" d="M43 157 99 72l92 31 73-63M43 157l85 48 63-102 26 100 47-123M99 72l92-42 73 10M128 205l-29-133M191 103l73-43"/>
            <path className="network-signal" d="M43 157 99 72l92 31 73-63M43 157l85 48 63-102 26 100 47-123"/>
            <circle cx="43" cy="157" r="8"/><circle cx="99" cy="72" r="10"/><circle cx="191" cy="103" r="12"/><circle cx="264" cy="60" r="8"/><circle cx="128" cy="205" r="7"/><circle cx="217" cy="202" r="9"/><circle cx="264" cy="60" r="22" className="network-ring"/>
          </svg>
          <span className="performance-word performance-word--one">signal</span><span className="performance-word performance-word--two">audience</span>
          <span className="performance-index">CAMPAIGN NETWORK / 06</span>
        </div>
      );
  }
}
