import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { BrandIcon, type BrandIconName } from "@/components/brand/brand-icon";
import { SectionTitle } from "@/components/brand/section-title";
import { MAP_URL, SHOP_ADDRESS, SHOP_PHONE, ZALO_URL } from "@/configs/contact";
import { PriceText } from "@/features/products/components/price-text";
import { SeasonBanner } from "@/features/products/components/season-banner";
import { formatCode } from "@/lib/product-pricing";
import { loadShowcase } from "./showcase";
import { ZaloQr } from "./zalo-qr";
import { HomePrices } from "./home-prices";
import { RingStage } from "./ring-stage";
import styles from "./home.module.css";

/** Stock photographs, until the shop has four pieces of its own to put here. */
const PIECES: { name: string; icon: BrandIconName; href: string; src: string; alt: string; sizes: string }[] = [
  { name: "Trang sức cưới", icon: "wedding", href: "/san-pham?dip=do-cuoi", src: "/home/kieng-cuoi.jpg", alt: "Kiềng vàng đính đá đỏ trên nền đen", sizes: "(min-width: 860px) 64vw, 100vw" },
  { name: "Dây chuyền", icon: "necklace", href: "/san-pham?loai=day-chuyen", src: "/home/day-chuyen-vang.jpg", alt: "Dây chuyền vàng và nhẫn vàng trên người mẫu", sizes: "(min-width: 860px) 32vw, 100vw" },
  { name: "Nhẫn", icon: "ring", href: "/san-pham?loai=nhan", src: "/home/nhan-vang.jpg", alt: "Bàn tay đeo nhẫn vàng và lắc vàng mảnh", sizes: "(min-width: 860px) 32vw, 100vw" },
  { name: "Vòng tay", icon: "bracelet", href: "/san-pham?loai=lac-vong", src: "/home/lac-tay.jpg", alt: "Vòng tay vàng mắt xích lớn", sizes: "(min-width: 860px) 56vw, 100vw" },
];

const SERVICES: { name: string; icon: BrandIconName; text: string }[] = [
  { name: "Thợ chế tác tại tiệm", icon: "craft", text: "Nhận làm mới, sửa và đặt trang sức theo mẫu." },
  { name: "Giấy đảm bảo", icon: "guarantee", text: "Sản phẩm bán ra có giấy đảm bảo tuổi vàng đi kèm." },
  { name: "Thu mua, đổi vàng", icon: "exchange", text: "Mua lại vàng và trang sức, hoặc đổi sang món khác bạn thích." },
];

export async function HomePage() {
  const { season, featured } = await loadShowcase();
  return (
    <div className={styles.home}>
      <RingStage behind={<HomePrices />}>
        <div className={styles.banner}>
          <h1 className={styles.name}>
            <span className="sr-only">Vàng Bạc Hồng Hằng</span>
            <span className={`heading ${styles.nameLarge}`} aria-hidden data-name>
              {["Hồng", "Hằng"].map((word, w) => (
                <span key={word}>
                  {w > 0 && " "}
                  <span className={styles.word}>
                    {[...word].map((letter, i) => (
                      <span key={i} className={styles.letter} style={{ "--i": w * 4 + i } as CSSProperties}>
                        {letter}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </span>
          </h1>
          <div className={styles.offer}>
            <p className={`heading ${styles.offerText}`}>
              <span>Tiệm vàng bạc, trang sức</span> <span>tại {SHOP_ADDRESS}</span>
            </p>
            <div className={styles.actions}>
              <a href={ZALO_URL} target="_blank" rel="noopener noreferrer" className={styles.primary}>
                <BrandIcon name="chat" />
                Nhắn Zalo
              </a>
              <a href="#gia-hom-nay" className={styles.quiet}>
                Xem giá hôm nay
              </a>
            </div>
          </div>
        </div>
      </RingStage>

      {season.length > 0 && (
        <section className={`${styles.section} ${styles.season}`} aria-label="Bộ sưu tập đang mùa">
          {season.map(({ collection, products }) => (
            <SeasonBanner key={collection.id} collection={collection} products={products} />
          ))}
        </section>
      )}

      <section className={`${styles.section} ${styles.pieces}`}>
        <div className={styles.piecesHead}>
          <SectionTitle>Trang sức cho ngày thường và ngày cưới</SectionTitle>
          <p className={styles.lead}>
            Xem mẫu trước, ưng món nào thì nhắn Zalo hỏi giá và cỡ, rồi ghé tiệm thử.
          </p>
        </div>
        <div className={styles.wall}>
          {featured.map((product, i) => (
            <Link key={product.id} href={`/san-pham/${formatCode(product.code)}`} className={styles.piece}>
              <span className={`${styles.pieceFrame} ${styles.opens}`}>
                <Image src={product.images[0]} alt="" fill sizes={PIECES[i].sizes} />
              </span>
              <span className={styles.productName}>{product.name}</span>
              <PriceText from={product.from} />
            </Link>
          ))}
          {!featured.length && PIECES.map((piece) => (
            <Link key={piece.name} href={piece.href} className={styles.piece}>
              <span className={`${styles.pieceFrame} ${styles.opens}`}>
                <Image src={piece.src} alt={piece.alt} fill sizes={piece.sizes} />
              </span>
              <span className={`heading ${styles.pieceName}`}>
                <BrandIcon name={piece.icon} />
                {piece.name}
              </span>
            </Link>
          ))}
        </div>
        {featured.length ? (
          <Link href="/san-pham" className={styles.allPieces}>
            Xem tất cả trang sức
          </Link>
        ) : (
          <p className={styles.note}>Ảnh minh họa.</p>
        )}
      </section>

      <section id="cua-hang" className={styles.shop}>
        <figure className={`${styles.shopPhoto} ${styles.opens}`}>
          <Image
            src="/home/tho-kim-hoan.jpg"
            alt="Bàn tay thợ kim hoàn đang giũa một chiếc nhẫn vàng"
            fill
            sizes="(min-width: 860px) 42vw, 100vw"
          />
          <figcaption>Ảnh minh họa</figcaption>
        </figure>
        <div className={styles.section}>
          <SectionTitle onGold>Làm ra, bán&nbsp;ra, rồi mua&nbsp;lại</SectionTitle>
          <dl className={styles.services}>
            {SERVICES.map((service) => (
              <div key={service.name} data-icon-host>
                <BrandIcon name={service.icon} />
                <dt className="heading">{service.name}</dt>
                <dd>{service.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`${styles.section} ${styles.ledger}`}>
        <div className={styles.book}>
          <div className={styles.page}>
            <SectionTitle onGold>Vàng bạn giữ hôm&nbsp;nay đáng bao&nbsp;nhiêu?</SectionTitle>
            <p className={styles.lead}>
              Ghi lại mỗi lần mua, bán. Sổ tích lũy tính lãi lỗ theo đúng giá mua vào của tiệm, mở ra là thấy.
            </p>
            <Link href="/dang-nhap" className={styles.primary}>
              <BrandIcon name="ledger" />
              Mở sổ tích lũy
            </Link>
          </div>
          <div className={styles.page}>
            <table className={styles.sample}>
              <caption>Ví dụ, không phải giá thật</caption>
              <tbody>
                <tr>
                  <th scope="row">Nhẫn Tròn đang giữ</th>
                  <td>3 chỉ</td>
                </tr>
                <tr>
                  <th scope="row">Đã mua hết</th>
                  <td>30.000.000</td>
                </tr>
                <tr>
                  <th scope="row">Bán lại hôm nay</th>
                  <td>33.000.000</td>
                </tr>
                <tr>
                  <th scope="row">Lãi</th>
                  <td>+3.000.000</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.visit}`}>
        <div>
          <SectionTitle>Gọi một tiếng, hoặc ghé tiệm</SectionTitle>
          <a href={`tel:${SHOP_PHONE}`} className={styles.phone}>
            {SHOP_PHONE.replace(/(\d{4})(\d{3})(\d{3})/, "$1 $2 $3")}
          </a>
          <address>
            Vàng Bạc Hồng Hằng
            <br />
            {SHOP_ADDRESS}
          </address>
          <div className={styles.actions}>
            <a href={ZALO_URL} target="_blank" rel="noopener noreferrer" className={styles.primary}>
              <BrandIcon name="chat" />
              Nhắn Zalo
            </a>
            <a href={MAP_URL} target="_blank" rel="noopener noreferrer" className={styles.secondary}>
              <BrandIcon name="place" />
              Tìm trên bản đồ
            </a>
          </div>
        </div>
        {/* A jewellery tag; on a phone the button does the same, so it shows from tablets up */}
        <div className={styles.tag}>
          <svg viewBox="0 0 40 400" className={styles.thread} aria-hidden>
            <circle cx="20" cy="377" r="9" />
            <path d="M20 0C15 130 10 270 13 372c1 14 13 14 14 0C30 270 25 130 20 0" />
          </svg>
          <div className={styles.card}>
            <p className="heading">Hồng Hằng</p>
            <ZaloQr className={styles.qr} />
            <p>Quét mã để nhắn Zalo</p>
          </div>
        </div>
      </section>
    </div>
  );
}
