/**
 * Case Controller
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
  Patch,
} from '@nestjs/common';
import { CaseService } from './case.service';
import {
  CreateCaseDto,
  UpdateCaseDto,
  QueryCaseDto,
  CaseStatus,
  CasePriority,
} from './dto';

@Controller('cases')
export class CaseController {
  constructor(private readonly caseService: CaseService) {}

  @Post()
  create(@Body() createCaseDto: CreateCaseDto) {
    return this.caseService.create(createCaseDto);
  }

  @Get()
  findAll(@Query() query: QueryCaseDto) {
    return this.caseService.findAll(query);
  }

  @Get('statistics')
  getStatistics() {
    return this.caseService.getStatistics();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.caseService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateCaseDto: UpdateCaseDto) {
    return this.caseService.update(id, updateCaseDto);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: CaseStatus) {
    return this.caseService.updateStatus(id, status);
  }

  @Patch(':id/priority')
  updatePriority(
    @Param('id') id: string,
    @Body('priority') priority: CasePriority,
  ) {
    return this.caseService.updatePriority(id, priority);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.caseService.remove(id);
  }
}
