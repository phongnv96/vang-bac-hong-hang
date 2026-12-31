import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { BrandIcon } from "@/components/brand/brand-icon";
import { Logo } from "@/components/brand/logo";
import { SHOP_PHONE } from "@/configs/contact";
import { DesktopAuth, MobileAuth } from "./header-auth";

const NAVIGATION_LINKS = [
  { href: "/", label: "Trang Chủ" },
  { href: "/bang-gia-vang", label: "Bảng Giá Vàng" },
  { href: "/san-pham", label: "Sản Phẩm" },
  { href: "/#cua-hang", label: "Cửa Hàng" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-linear-to-b from-background to-background/70 backdrop-blur-sm">
      <div className="px-[clamp(1.25rem,4vw,4rem)] h-16 md:h-20 flex items-center justify-between transition-all">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <Logo />
          <span className="heading text-3xl md:text-4xl leading-none pt-1.5 text-primary">
            Hồng Hằng
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAVIGATION_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Call To Action */}
        <div className="hidden lg:flex items-center gap-4">
          <DesktopAuth />
          <Button asChild className="bg-primary text-primary-foreground font-semibold hover:brightness-110">
            <a href={`tel:${SHOP_PHONE}`}>
              <BrandIcon name="phone" className="size-5" />
              {SHOP_PHONE}
            </a>
          </Button>
        </div>

        {/* Mobile Navigation (Sheet) */}
        <div className="lg:hidden flex items-center">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-primary">
                <Menu className="w-6 h-6" />
                <span className="sr-only">Mở menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="theme-shop bg-background text-foreground border-l-border overflow-y-auto px-6 pt-5 pb-8">
              <SheetTitle className="heading text-4xl text-primary mb-6 flex items-center gap-3">
                <Logo />
                Hồng&nbsp;Hằng
              </SheetTitle>
              
              {/* Mobile Auth Section */}
              <div className="mb-6 pb-6 border-b border-border/50">
                <MobileAuth />
              </div>

              <nav className="flex flex-col gap-4">
                {NAVIGATION_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-lg font-medium text-foreground/80 hover:text-primary transition-colors uppercase py-2 border-b border-border/50"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-8">
                <Button asChild className="w-full bg-primary text-primary-foreground font-bold py-6">
                  <a href={`tel:${SHOP_PHONE}`}>
                    <BrandIcon name="phone" className="size-5" />
                    GỌI TƯ VẤN NGAY
                  </a>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
        
      </div>
    </header>
  );
}
