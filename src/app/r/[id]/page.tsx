// TODO: load report by id, hide email/company, render headline numbers + lever chart,
// and export generateMetadata with an OG image (add opengraph-image.tsx using next/og).
export default function Report({ params }: { params: { id: string } }) { return <main>Report {params.id}</main>; }
