import { FoodItemEditor } from "@/components/admin/FoodItemEditor";

type EditFoodItemPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditFoodItemPage({ params }: EditFoodItemPageProps) {
  const { id } = await params;
  return <FoodItemEditor itemId={id} />;
}
