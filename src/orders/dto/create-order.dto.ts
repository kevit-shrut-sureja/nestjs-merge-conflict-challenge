import { Type } from "class-transformer"
import { ArrayNotEmpty, IsInt, IsNumber, IsOptional, IsString, Min, ValidateNested } from "class-validator"

export class OrderItem {
    @IsString()
    sku: string

    @IsInt()
    @Min(1)
    quantity: number

    @IsNumber()
    @Min(0)
    price: number
}

export class CreateOrderDto {
    @IsString()
    customerName: string

    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => OrderItem)
    items: OrderItem[]

    @IsOptional()
    @IsString()
    couponCode?: string
}
