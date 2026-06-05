import type { Item, PriceUpdate } from "../types/types";

type ItemRowProps = {
  item: Item;
  price?: PriceUpdate;
};

export function ItemRow({ item, price }: ItemRowProps) {
  const change = price ? parseFloat(price.change) : 0;
  const dirClass = change > 0 ? "item-cell--up" : change < 0 ? "item-cell--down" : "";
  const arrow = change > 0 ? "▲" : change < 0 ? "▼" : "";

  return (
    <tr>
      <td className="item-cell">{item.id}</td>
      <td className="item-cell">{item.name}</td>
      <td className={`item-cell ${dirClass}`}>
        {price ? (
          <span className="price-cell">
            <span className="price-cell-arrow">{arrow}</span>
            <span className="price-cell-value">{price.price.toFixed(3)}</span>
          </span>
        ) : (
          "-"
        )}
      </td>
      <td className="item-cell">{price ? new Date(price.asOf).toLocaleTimeString() : "-"}</td>
    </tr>
  );
}