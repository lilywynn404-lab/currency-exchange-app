/// <reference types="nativewind/types" />

declare module "react-native-svg" {
  import { ComponentClass, ReactElement } from "react";
  import { ViewStyle, TextStyle } from "react-native";

  export interface SvgProps {
    width?: number | string;
    height?: number | string;
    viewBox?: string;
    preserveAspectRatio?: string;
    style?: ViewStyle;
  }

  export const Svg: ComponentClass<SvgProps>;
  export const Circle: ComponentClass<any>;
  export const Ellipse: ComponentClass<any>;
  export const G: ComponentClass<any>;
  export const Text: ComponentClass<any>;
  export const TSpan: ComponentClass<any>;
  export const TextPath: ComponentClass<any>;
  export const Path: ComponentClass<any>;
  export const Polygon: ComponentClass<any>;
  export const Polyline: ComponentClass<any>;
  export const Line: ComponentClass<any>;
  export const Rect: ComponentClass<any>;
  export const Use: ComponentClass<any>;
  export const Image: ComponentClass<any>;
  export const Symbol: ComponentClass<any>;
  export const Defs: ComponentClass<any>;
  export const LinearGradient: ComponentClass<any>;
  export const RadialGradient: ComponentClass<any>;
  export const Stop: ComponentClass<any>;
  export const ClipPath: ComponentClass<any>;
  export const Pattern: ComponentClass<any>;
  export const Mask: ComponentClass<any>;
}

declare module "react-native-svg-charts" {
  import { ComponentClass } from "react";
  import { ViewStyle } from "react-native";

  export interface LineChartProps {
    data: number[];
    style?: ViewStyle;
    curve?: any;
  }

  export const LineChart: ComponentClass<LineChartProps>;
}

declare module "d3-shape" {
  export const curveLinear: any;
  export const curveMonotoneX: any;
  export const curveMonotoneY: any;
}
