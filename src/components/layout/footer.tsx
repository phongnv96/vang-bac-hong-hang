import Link from "next/link";
import { Facebook, Mail } from "lucide-react";
import { BrandIcon } from "@/components/brand/brand-icon";
import { Logo } from "@/components/brand/logo";
import { SHOP_ADDRESS, SHOP_PHONE, ZALO_URL } from "@/configs/contact";

export function Footer() {
  return (
    <footer className="bg-background border-t border-primary/20 text-foreground pt-16 pb-8">
      <div className="px-[clamp(1.25rem,4vw,4rem)]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          
          {/* Brand & Intro */}
          <div className="space-y-4 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3 mb-2 group">
              <Logo />
              <span className="heading text-4xl leading-none pt-1.5 text-primary">
                Hồng Hằng
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Tiệm vàng bạc tại {SHOP_ADDRESS}. Bán trang sức, nhận chế tác, thu mua và đổi vàng.
            </p>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="heading text-3xl text-primary">Liên hệ</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start">
                <BrandIcon name="place" className="size-5 mr-3 text-primary" />
                <span>{SHOP_ADDRESS}</span>
              </li>
              <li className="flex items-center">
                <BrandIcon name="phone" className="size-5 mr-3 text-primary" />
                <a href={`tel:${SHOP_PHONE}`} className="hover:text-primary transition-colors">{SHOP_PHONE}</a>
              </li>
              <li className="flex items-center">
                <Mail className="w-5 h-5 mr-3 text-primary shrink-0" />
                <span>contact@vangbachonghang.com</span>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="heading text-3xl text-primary">Khám phá</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/bang-gia-vang" className="text-muted-foreground hover:text-primary transition-colors">
                  Bảng Giá Vàng Trực Tuyến
                </Link>
              </li>
              <li>
                <Link href="/san-pham" className="text-muted-foreground hover:text-primary transition-colors">
                  Trang Sức
                </Link>
              </li>
            </ul>
          </div>

          {/* Socials & Business Info */}
          <div className="space-y-4">
            <h3 className="heading text-3xl text-primary">Kết nối</h3>
            <div className="flex gap-4 mb-6">
              <a href="#" className="w-10 h-10 border border-primary/30 flex items-center justify-center text-primary/80 hover:bg-primary hover:text-primary-foreground transition-all">
                <Facebook className="w-5 h-5" />
              </a>
              <a href={ZALO_URL} target="_blank" rel="noopener noreferrer" className="h-10 px-4 border border-primary/30 flex items-center justify-center text-sm font-semibold text-primary/80 hover:bg-primary hover:text-primary-foreground transition-all">
                Zalo
              </a>
            </div>
            
            <div className="p-4 bg-primary/5 rounded-md border border-primary/10">
              <p className="text-xs text-muted-foreground mb-1">CƠ SỞ VÀNG BẠC HỒNG HẰNG</p>
              <p className="text-xs text-muted-foreground">Mã số thuế: 01xxxxxxx</p>
            </div>
          </div>
          
        </div>

        {/* Bottom Banner */}
        <div className="pt-8 border-t border-primary/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground/60">
            &copy; {new Date().getFullYear()} Vàng Bạc Hồng Hằng. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
