"use server";
import {quote} from "./routine-price";
import {getShopSettings} from "./shop-settings";
export async function routineQuote(raw:string,zone?:string){return quote(raw,zone,await getShopSettings())}
