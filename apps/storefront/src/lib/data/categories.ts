"use server"

import { sdk } from "@/lib/config"
import { getMediaUrl } from "@/lib/util/media"
import { HttpTypes } from "@medusajs/types"
import { getCacheOptions } from "./cookies"

function normalizeCategoryMedia(
  category: HttpTypes.StoreProductCategory
): HttpTypes.StoreProductCategory {
  if (!category) return category
  return {
    ...category,
    products: category.products?.map((product) => ({
      ...product,
      thumbnail: getMediaUrl(product.thumbnail) ?? product.thumbnail,
      images:
        product.images?.map((img) => ({
          ...img,
          url: getMediaUrl(img.url) ?? img.url,
        })) ?? product.images,
    })),
    category_children: category.category_children?.map((child) =>
      normalizeCategoryMedia(child)
    ),
  }
}

export const listCategories = async (
  query?: Record<string, any>
): Promise<HttpTypes.StoreProductCategory[]> => {
  const next = {
    ...(await getCacheOptions("categories")),
  }

  const limit = query?.limit || 100

  return sdk.client
    .fetch<{ product_categories: HttpTypes.StoreProductCategory[] }>(
      "/store/product-categories",
      {
        query: {
          fields:
            "*category_children, *products, *parent_category, *parent_category.parent_category",
          limit,
          ...query,
        },
        next,
      }
    )
    .then(({ product_categories }) =>
      product_categories.map(normalizeCategoryMedia)
    )
}

export const getCategoryByHandle = async (
  categoryHandle: string[]
): Promise<HttpTypes.StoreProductCategory> => {
  const handle = `${categoryHandle.join("/")}`

  const next = {
    ...(await getCacheOptions("categories")),
  }

  return sdk.client
    .fetch<HttpTypes.StoreProductCategoryListResponse>(
      `/store/product-categories`,
      {
        query: {
          fields: "*category_children, *products",
          handle,
        },
        next,
      }
    )
    .then(({ product_categories }) =>
      normalizeCategoryMedia(product_categories[0])
    )
}
