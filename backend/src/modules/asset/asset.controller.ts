/**
 * Asset Controller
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
import { AssetService } from './asset.service';
import { CreateAssetDto, UpdateAssetDto, QueryAssetDto } from './dto';

@Controller('assets')
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @Post()
  create(@Body() createAssetDto: CreateAssetDto) {
    return this.assetService.create(createAssetDto);
  }

  @Get()
  findAll(@Query() query: QueryAssetDto) {
    return this.assetService.findAll(query);
  }

  @Get('case/:caseId')
  findByCaseId(@Param('caseId', ParseUUIDPipe) caseId: string) {
    return this.assetService.findByCaseId(caseId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAssetDto: UpdateAssetDto,
  ) {
    return this.assetService.update(id, updateAssetDto);
  }

  @Patch('sort-order')
  updateSortOrder(
    @Body()
    body: {
      caseId: string;
      assetOrders: { id: string; sortOrder: number }[];
    },
  ) {
    return this.assetService.updateSortOrder(body.caseId, body.assetOrders);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetService.remove(id);
  }
}
