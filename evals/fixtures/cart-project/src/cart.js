export function createCart() {
  const items = [];
  return {
    add(item) {
      items.push(item);
    },
    items() {
      return [...items];
    },
  };
}
