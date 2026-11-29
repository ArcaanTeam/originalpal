"use client";

import { useActionState } from "react";
import WishlistButtonUI from "./WishlistButtonUI";
import { changeWishlist } from "./changeWishlist";

export default function WishlistButton({
  productId,
  saved,
}: {
  productId: string;
  saved: boolean;
}) {
  const [state, action, pending] = useActionState(
    changeWishlist.bind(null, productId),
    { saved },
  );
  return (
    <WishlistButtonUI
      action={action}
      pending={pending}
      saved={state.saved}
      error={state.error}
    />
  );
}
