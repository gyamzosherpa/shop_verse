export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <p className="font-bold text-white text-lg mb-2">ShopVerse</p>
        <p className="text-sm">© {new Date().getFullYear()} ShopVerse. Built with the MERN stack.</p>
      </div>
    </footer>
  );
}
