alter table public.romero_orders
  add column delivery_address text,
  add column delivery_neighborhood text,
  add column payment_method text,
  add constraint romero_checkout_details check (
    (delivery_address is null and delivery_neighborhood is null and payment_method is null)
    or (
      delivery_address is not null and char_length(delivery_address) between 5 and 150
      and delivery_neighborhood is not null and char_length(delivery_neighborhood) between 2 and 80
      and payment_method is not null and payment_method in ('cash', 'transfer')
    )
  );
