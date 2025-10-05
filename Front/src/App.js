import './style.css';
import CertificateRegistryApp from './components/CertificateRegapp';

import { useEffect } from 'react';

// Mali hack: ubaci HashGenerator u levu kolonu pomoću DOM query (ili elegantnije – kroz context).
// Radićemo jednostavnije: izmenićemo komponentu HashGenerator da prima prop className.

export default function App() {
  // Možemo samo renderovati oba; HashGenerator će CSS-om stati kad ga ugradimo u left column
  // Jednostavnije: malo izmenimo HashGenerator (dodaj wrapper class).
  return (
    <>
      <CertificateRegistryApp />
      {/* HashGenerator ćemo mountovati ručno unutar leve kolone putem portala bi bilo overkill.
          Brža varijanta: pomeri HashGenerator u CertificateRegistryApp (u col-left) direktno ako želiš.
          Ako hoćeš odmah integrisano, prekopiraj komponentu HashGenerator u col-left panel-stack.
      */}
    </>
  );
}