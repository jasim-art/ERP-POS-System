import { parse } from 'csv-parse/sync';

export function parseProductsCsv(buffer) {
  const text = buffer.toString('utf-8');
  return parse(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
}

export function productsToCsv(products) {
  const headers = [
    'sku',
    'name_en',
    'name_ar',
    'description_en',
    'description_ar',
    'brand',
    'category_slug',
    'barcode',
    'price',
    'cost',
    'variants',
    'isActive',
  ];

  const escapeCsv = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = products.map((p) => {
    const variantsStr = (p.variants || [])
      .map((v) => `${v.size}:${v.color}:${v.stock}`)
      .join('|');
    return [
      p.sku,
      p.name?.en || '',
      p.name?.ar || '',
      p.description?.en || '',
      p.description?.ar || '',
      p.brand || '',
      p.category?.slug || '',
      p.barcode || '',
      p.price ?? 0,
      p.cost ?? 0,
      variantsStr,
      p.isActive !== false,
    ]
      .map(escapeCsv)
      .join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}
