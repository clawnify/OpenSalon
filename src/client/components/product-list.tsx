import { useState } from "preact/hooks";
import { useApp } from "../context";
import { Plus, Search, Trash2, AlertTriangle, Pencil } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "./pagination";
import { CreateProduct } from "./create-product";
import type { Product } from "../types";
import { EmptyState, FilterBar, PageHeader } from "./page-header";

export function ProductList() {
  const { products, productsPag, setProductsPage, productsSearch, setProductsSearch, deleteProduct } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  return (
    <div>
      <PageHeader title="Products" count={productsPag.total}>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="size-4" /> Add product
        </Button>
      </PageHeader>

      {showCreate && <CreateProduct onClose={() => setShowCreate(false)} />}
      {editingProduct && <CreateProduct product={editingProduct} onClose={() => setEditingProduct(null)} />}

      <FilterBar>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-8" aria-label="Search products" placeholder="Search products…" value={productsSearch} onInput={(e) => setProductsSearch((e.target as HTMLInputElement).value)} />
        </div>
      </FilterBar>

      {products.length === 0 ? (
        productsSearch ? (
          <EmptyState title="No products match" action={<Button variant="outline" size="sm" onClick={() => setProductsSearch("")}>Clear search</Button>}>
            Nothing in stock matches “{productsSearch}”.
          </EmptyState>
        ) : (
          <EmptyState title="No products yet" action={<Button size="sm" onClick={() => setShowCreate(true)}><Plus className="size-4" /> Add product</Button>}>
            Track what you sell and use, with a low-stock alert for each.
          </EmptyState>
        )
      ) : (
        <>
          <div className="divide-y divide-rule border-b border-rule lg:hidden">
            {products.map((p) => (
              <div key={p.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {[p.brand, p.category, p.sku && `SKU: ${p.sku}`].filter(Boolean).join(" · ") || "No product details"}
                    </p>
                  </div>
                  {p.stock <= p.low_stock_alert && (
                    <Badge variant="warning">Low stock</Badge>
                  )}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                  <div><p className="text-xs text-muted-foreground">Price</p><p className="tabular font-medium">${p.price.toFixed(2)}</p></div>
                  <div><p className="text-xs text-muted-foreground">Cost</p><p className="tabular">${p.cost.toFixed(2)}</p></div>
                  <div><p className="text-xs text-muted-foreground">Stock</p><p className={p.stock <= p.low_stock_alert ? "tabular flex items-center gap-1 font-medium text-warning" : "tabular font-medium"}>{p.stock <= p.low_stock_alert && <AlertTriangle className="size-3.5" />}{p.stock}</p></div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button variant="outline" className="h-8 px-3" onClick={() => setEditingProduct(p)}>
                    <Pencil className="size-4" /> Edit
                  </Button>
                  <Button variant="destructive" className="h-8 px-3" onClick={() => deleteProduct(p.id)}>
                    <Trash2 className="size-4" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden lg:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="w-32">Brand</TableHead>
                <TableHead className="w-32">Category</TableHead>
                <TableHead className="w-24 text-right">Price</TableHead>
                <TableHead className="w-24 text-right">Cost</TableHead>
                <TableHead className="w-24 text-right">Stock</TableHead>
                <TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="font-medium">{p.name}</div>
                    {p.sku && <div className="text-xs text-muted-foreground">SKU {p.sku}</div>}
                  </TableCell>
                  <TableCell>{p.brand || "—"}</TableCell>
                  <TableCell>
                    {p.category && <Badge variant="secondary">{p.category}</Badge>}
                  </TableCell>
                  <TableCell className="tabular text-right font-medium">${p.price.toFixed(2)}</TableCell>
                  <TableCell className="tabular text-right text-muted-foreground">${p.cost.toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <span className={p.stock <= p.low_stock_alert ? "tabular inline-flex items-center justify-end gap-1 font-medium text-warning" : "tabular"}>
                      {p.stock <= p.low_stock_alert && <AlertTriangle className="size-3.5" aria-label="Low stock" />}
                      {p.stock}
                    </span>
                  </TableCell>
                  <TableCell className="py-0">
                    <div className="flex justify-end gap-1">
                    <Button aria-label={`Edit ${p.name}`} variant="ghost" size="icon" onClick={() => setEditingProduct(p)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button aria-label={`Delete ${p.name}`} variant="ghost" size="icon" className="hover:text-destructive" onClick={() => deleteProduct(p.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
          <Pagination pag={productsPag} setPage={setProductsPage} />
        </>
      )}
    </div>
  );
}
