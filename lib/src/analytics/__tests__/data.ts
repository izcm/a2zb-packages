export type Order = {
  id: number;
  city: string;
  product: string;
  email: string;
  quantity: number;
  price: number;
};

// by city:    Oslo 3, Bergen 3, Trondheim 2
// by product: coffee 4, tea 2, mug 2
// by email:   anna 3, ben 3, cara 2
export const testData: Order[] = [
  {
    id: 1,
    city: "Oslo",
    product: "coffee",
    email: "anna@example.com",
    quantity: 2,
    price: 90,
  },
  {
    id: 2,
    city: "Oslo",
    product: "tea",
    email: "ben@example.com",
    quantity: 1,
    price: 65,
  },
  {
    id: 3,
    city: "Bergen",
    product: "coffee",
    email: "cara@example.com",
    quantity: 3,
    price: 90,
  },
  {
    id: 4,
    city: "Oslo",
    product: "mug",
    email: "anna@example.com",
    quantity: 1,
    price: 150,
  },
  {
    id: 5,
    city: "Trondheim",
    product: "coffee",
    email: "ben@example.com",
    quantity: 1,
    price: 90,
  },
  {
    id: 6,
    city: "Bergen",
    product: "tea",
    email: "anna@example.com",
    quantity: 2,
    price: 65,
  },
  {
    id: 7,
    city: "Trondheim",
    product: "mug",
    email: "cara@example.com",
    quantity: 2,
    price: 150,
  },
  {
    id: 8,
    city: "Bergen",
    product: "coffee",
    email: "ben@example.com",
    quantity: 1,
    price: 90,
  },
];
