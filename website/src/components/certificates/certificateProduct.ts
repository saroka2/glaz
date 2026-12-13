import type { CertificateConfig, CertificateProduct } from "@/lib/types";

export function certificateShootTypesFor(
  config: CertificateConfig,
  product: CertificateProduct,
) {
  return config.shootTypes.filter((s) => s.product === product);
}

export function certificateDesignsFor(config: CertificateConfig, product: CertificateProduct) {
  return config.designs.filter((d) => d.product === product && d.is_active);
}

export function certificateDefaultsForProduct(
  config: CertificateConfig,
  product: CertificateProduct,
) {
  const shootTypes = certificateShootTypesFor(config, product);
  const designs = certificateDesignsFor(config, product);
  return {
    shootType: shootTypes[0]?.id ?? (product === "aura" ? "aura" : "individual"),
    designId: designs[0]?.id ?? "",
  };
}