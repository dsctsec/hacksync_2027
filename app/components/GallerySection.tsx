import Image from "next/image";

const GALLERY_IMAGES = [
  {
    id: 1,
    name: "Doctor Doom",
    image: "/gallary/Tony Star ( marvel).jpg",
    accent: "#00ff9c",
  },
  {
    id: 2,
    name: "Thor Odinson",
    image: "/gallary/Thor.jpg",
    accent: "#38bdf8",
  },
  {
    id: 3,
    name: "Incredible Hulk",
    image: "/gallary/hulk.jpg",
    accent: "#4ade80",
  },
  {
    id: 4,
    name: "Spider-Man",
    image: "/gallary/spiderman.jpg",
    accent: "#f43f5e",
  },
];

export default function GallerySection() {
  return <section id="gallery" className="hs-comic hs-gallery" aria-labelledby="gallery-title"><header><p className="hs-chapter">A universe of extraordinary characters</p><h2 id="gallery-title">MULTIVERSE<br />GALLERY.</h2></header><div className="hs-gallerySpread">{GALLERY_IMAGES.map(item => <figure key={item.id} className="hs-character"><div className="hs-characterArt"><Image src={item.image} alt={item.name} fill sizes="(max-width: 700px) 100vw, 55vw" /></div><figcaption>{item.name}</figcaption></figure>)}</div></section>;
}
