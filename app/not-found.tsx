import Link from 'next/link';
import PageSky from '@/components/PageSky';

export default function NotFound() {
  return (
    <div className="page" style={{ display: 'grid', placeItems: 'center', textAlign: 'center' }}>
      <PageSky seed={404} />
      <div className="wrap">
        <div className="eyebrow">404 · off the map</div>
        <h1 className="h2">This trail <span className="italic">doesn’t go anywhere.</span></h1>
        <p className="lede" style={{ margin: '18px auto 0' }}>The page you’re after isn’t here. The window is always open, though.</p>
        <Link href="/" className="btn primary" style={{ marginTop: 30 }}>Back to the window</Link>
      </div>
    </div>
  );
}
