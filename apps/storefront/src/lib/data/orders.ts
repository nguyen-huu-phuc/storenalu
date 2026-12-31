"use server"

import { sdk } from "@/lib/config"
import { getAuthHeaders, getCacheOptions } from "@/lib/data/cookies"
import medusaError from "@/lib/util/medusa-error"
import { getMediaUrl } from "@/lib/util/media"
import { HttpTypes } from "@medusajs/types"

export const retrieveOrder = async (id: string) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("orders")),
  }

  return sdk.client
    .fetch<HttpTypes.StoreOrderResponse>(`/store/orders/${id}`, {
      method: "GET",
      query: {
        fields:
          "*payment_collections.payments,*items,+items.metadata,*items.variant,*items.product",
      },
      headers,
      next,
    })
    .then(({ order }) => ({
      ...order,
      items: order.items?.map((item) => ({
        ...item,
        thumbnail: getMediaUrl(item.thumbnail) ?? item.thumbnail,
        product: item.product
          ? {
              ...item.product,
              thumbnail:
                getMediaUrl(item.product.thumbnail) ?? item.product.thumbnail,
            }
          : item.product,
        variant: item.variant
          ? {
              ...item.variant,
              product: item.variant.product
                ? {
                    ...item.variant.product,
                    thumbnail:
                      getMediaUrl(item.variant.product.thumbnail) ??
                      item.variant.product.thumbnail,
                  }
                : item.variant.product,
            }
          : item.variant,
      })),
    }) as HttpTypes.StoreOrder)
    .catch((err) => medusaError(err))
}

export const listOrders = async (
  limit: number = 10,
  offset: number = 0,
  filters?: Record<string, any>
) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("orders")),
  }

  return sdk.client
    .fetch<HttpTypes.StoreOrderListResponse>(`/store/orders`, {
      method: "GET",
      query: {
        limit,
        offset,
        order: "-created_at",
        fields: "*items,+items.metadata,*items.variant,*items.product",
        ...filters,
      },
      headers,
      next,
    })
    .then(({ orders }) => orders.map((order) => ({
      ...order,
      items: order.items?.map((item) => ({
        ...item,
        thumbnail: getMediaUrl(item.thumbnail) ?? item.thumbnail,
        product: item.product
          ? {
              ...item.product,
              thumbnail:
                getMediaUrl(item.product.thumbnail) ?? item.product.thumbnail,
            }
          : item.product,
        variant: item.variant
          ? {
              ...item.variant,
              product: item.variant.product
                ? {
                    ...item.variant.product,
                    thumbnail:
                      getMediaUrl(item.variant.product.thumbnail) ??
                      item.variant.product.thumbnail,
                  }
                : item.variant.product,
            }
          : item.variant,
      })),
    })) as HttpTypes.StoreOrder[])
    .catch((err) => medusaError(err))
}
