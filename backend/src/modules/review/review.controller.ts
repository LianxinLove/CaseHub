/**
 * Review Controller
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto, UpdateReviewDto, QueryReviewDto } from './dto';

@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  create(@Body() createReviewDto: CreateReviewDto) {
    return this.reviewService.create(createReviewDto);
  }

  @Get()
  findAll(@Query() query: QueryReviewDto) {
    return this.reviewService.findAll(query);
  }

  @Get('case/:caseId')
  findByCaseId(@Param('caseId', ParseUUIDPipe) caseId: string) {
    return this.reviewService.findByCaseId(caseId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.reviewService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateReviewDto: UpdateReviewDto,
  ) {
    return this.reviewService.update(id, updateReviewDto);
  }

  @Patch(':id/submit')
  submit(@Param('id', ParseUUIDPipe) id: string) {
    return this.reviewService.submit(id);
  }

  @Patch(':id/conclude')
  conclude(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('conclusion')
    conclusion: 'approved' | 'rejected' | 'approved_with_changes',
  ) {
    return this.reviewService.conclude(id, conclusion);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.reviewService.remove(id);
  }
}
