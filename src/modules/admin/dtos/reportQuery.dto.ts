import { IsEnum } from "class-validator";
import { ReportRange } from "src/utils/enums";

/* eslint-disable prettier/prettier */
export class ReportQueryDto{
    @IsEnum(ReportRange)
    range!:ReportRange
}