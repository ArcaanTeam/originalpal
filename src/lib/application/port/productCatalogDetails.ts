import "server-only";

export type CatalogProductDetails = {
  updatedAt: string;
  brandSlug: string;
  gallery: { url: string; alt: string; title?: string | null }[];
  specifications: {
    key: string;
    label: string;
    value: string;
    filterable: boolean;
  }[];
  variants: {
    id?: string;
    sku: string;
    optionLabel: string;
    priceToman: number;
    available?: number;
  }[];
};

export type CatalogBrand = {
  displayId?: number;
  slug: string;
  name: string;
  featuredPosition: number | null;
};

export interface ProductCatalogDetailsRepository {
  read(id: string): Promise<{
    name: string;
    slug: string;
    details: CatalogProductDetails;
  } | null>;
  save(id: string, details: CatalogProductDetails): Promise<string>;
  listAttributes(): Promise<
    {
      key: string;
      label: string;
      value: string;
      filterable: boolean;
      productId: string;
      name: string;
    }[]
  >;
  listBrands(): Promise<CatalogBrand[]>;
  deleteBrand(slug: string): Promise<number[]>;
  saveBrand(brand: CatalogBrand): Promise<void>;
}
