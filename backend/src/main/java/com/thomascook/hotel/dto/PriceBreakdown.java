package com.thomascook.hotel.dto;
import java.math.BigDecimal;
public record PriceBreakdown(BigDecimal pricePerNight,long nights,int rooms,BigDecimal subtotal,BigDecimal taxes,BigDecimal total){}
