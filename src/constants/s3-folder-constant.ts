
const S3_FOLDER = {
  PRODUCT_FOLDER:(client_id:string, product_id:string) =>`crm/commerce/client/${client_id}/products/${product_id}`,
  COMMERCE_PRODUCT_BULK_UPLOAD: (client_id: string, product_category_id: string, product_subcategory_id: string) => `client/${client_id}/product_category/${product_category_id}/product_subcategory/${product_subcategory_id}/product_uploads`,
  COMMERCE_PRODUCT_TAG_BULK_UPLOAD: (client_id: string) => `client/${client_id}/product_tag_uploads`,
  COMMERCE_PRODUCT_CATEGORY_BULK_UPLOAD: (client_id: string) => `client/${client_id}/product_category_uploads`,
  COMMERCE_PRODUCT_SUBCATEGORY_BULK_UPLOAD: (client_id: string, product_category_id: string) => `client/${client_id}/product_category/${product_category_id}/product_subcategory_uploads`,
  COMMERCE_PRODUCT_CATEGORY:(user_id:string)=>`crm/commerce/user/${user_id}/product-category`,
  COMMERCE_PRODUCT_SUBCATEGORY: (user_id: string) => `crm/commerce/user/${user_id}/product-subcategory`,
  COMMERCE_WAREHOUSE: (user_id: string) => `crm/commerce/user/${user_id}/warehouse`,
  COMMERCE_BUSINESS_CATEGORY: (client_id: string, business_category_id: string) => `client/${client_id}/business_category/${business_category_id}`,
  COMMERCE_BUSINESS_SUBCATEGORY: (client_id: string, business_subcategory_id: string) => `client/${client_id}/business_subcategory/${business_subcategory_id}`, 
  PRODUCT_BULK_UPLOAD: (client_id: string,) => `crm/client/${client_id}/products/bulk-upload`,
  PRODUCT_VARIANT_BULK_UPLOAD: (client_id: string, filename: string) => `commerce/client/${client_id}/product-variants/bulk`,
  PRODUCT_MEDIA: (client_id: string,) =>`client/${client_id}/product`,
  PRODUCT_VARIANT:(client_id:string, product_id:string,product_variant_id:string) =>`client/${client_id}/products/${product_id}/variants/${product_variant_id}`,
};

export default S3_FOLDER;
