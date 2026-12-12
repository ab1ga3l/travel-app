// Trips now live on Home: old links to /trips go there.
import { Redirect } from "expo-router";

export default function TripsMoved() {
  return <Redirect href="/" />;
}
