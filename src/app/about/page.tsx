export default function AboutPage() {
  return (
    <article className="prose max-w-2xl">
      <h1 className="text-3xl font-extrabold">About BiteGo</h1>
      <p className="mt-4 text-stone-600">
        BiteGo is a full-stack food delivery demo inspired by Swiggy and Zomato. It includes a
        customer storefront, restaurant kitchen console, rider app, and a simple admin overview.
        Orders are stored on the server so every role can collaborate on the same ticket.
      </p>
      <p className="mt-3 text-stone-600">
        Payments are simulated. This project is not affiliated with any commercial delivery brand.
      </p>
    </article>
  );
}
