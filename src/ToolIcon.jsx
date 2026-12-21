export default function ToolIcon({ name }) {
  return <img src={`./work/${name}.${name === 'vercel' ? 'svg' : 'png'}`} alt="" width="23" height="23" loading="lazy" decoding="async" />
}
