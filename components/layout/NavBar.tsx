import Link from "next/link";

export default function NavBar() {
  return (
    <nav className="sticky top-0 z-50 bg-surface-container/95 backdrop-blur-md border-b border-outline/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex-shrink-0 flex items-center gap-3 cursor-pointer">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary">
                apartment
              </span>
            </div>
            <span className="text-xl font-medium tracking-tight text-on-surface">
              LuxeEstate
            </span>
          </Link>
          <div className="hidden md:flex items-center space-x-1">
            <a
              className="text-primary font-semibold text-sm px-4 py-2 rounded-full bg-primary-container"
              href="#"
            >
              Buy
            </a>
            <a
              className="text-on-surface-variant hover:bg-surface-variant/50 font-medium text-sm px-4 py-2 rounded-full transition-all"
              href="#"
            >
              Rent
            </a>
            <a
              className="text-on-surface-variant hover:bg-surface-variant/50 font-medium text-sm px-4 py-2 rounded-full transition-all"
              href="#"
            >
              Sell
            </a>
            <a
              className="text-on-surface-variant hover:bg-surface-variant/50 font-medium text-sm px-4 py-2 rounded-full transition-all"
              href="#"
            >
              Saved Homes
            </a>
          </div>
          <div className="flex items-center space-x-2">
            <button className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-variant transition-colors">
              <span className="material-symbols-outlined">search</span>
            </button>
            <button className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-variant transition-colors relative">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-surface-container"></span>
            </button>
            <div className="w-px h-8 bg-outline/20 mx-2"></div>
            <button className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-surface-variant overflow-hidden ring-2 ring-transparent hover:ring-primary transition-all">
                <img
                  alt="Profile"
                  className="w-full h-full object-cover"
                  data-alt="User profile portrait smiling"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCAWhQZ663Bd08kmzjbOPmUk4UIxYooNONShMEFXLR-DtmVi6Oz-TiaY77SPwFk7g0OobkeZEOMvt6v29mSOD0Xm2g95WbBG3ZjWXmiABOUwGU0LOySRfVDo-JTXQ0-gtwjWxbmue0qDm91m-zEOEZwAW6iRFB1qC1bAU-wkjxm67Sbztq8w7srHkFT9bVEC86qG-FzhOBTomhAurNRmx9l8Yfqabk328NfdKuVLckgCdaPsNFE3yN65MeoRi05GA_gXIMwG4YDIeA"
                />
              </div>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
