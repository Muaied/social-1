import {
  AnyKeys, CreateOptions, DeleteResult, HydratedDocument, Model, PopulateOptions,
  ProjectionType, QueryFilter, QueryOptions, UpdateQuery, UpdateWriteOpResult,
  MongooseUpdateQueryOptions,
} from "mongoose";

export interface IPaginate<T> {
  count: number;
  limit: number;
  pages: number;
  currentPage: number | undefined;
  docs: T[] | HydratedDocument<T>[];
}

export abstract class DatabaseRepository<TRawDocType> {
  constructor(protected model: Model<TRawDocType>) {}

  async create({ data, options }: { data: AnyKeys<TRawDocType>[]; options?: CreateOptions }): Promise<HydratedDocument<TRawDocType>[]> {
    return (await this.model.create(data as any, options)) as any;
  }
  async createOne({ data, options }: { data: AnyKeys<TRawDocType>; options?: CreateOptions }): Promise<HydratedDocument<TRawDocType>> {
    const [doc] = (await this.create({ data: [data], options })) || [];
    return doc as HydratedDocument<TRawDocType>;
  }

  async findOne(args: { filter?: QueryFilter<TRawDocType>; projection?: ProjectionType<TRawDocType> | null; options?: QueryOptions<TRawDocType> & { lean: false } }): Promise<HydratedDocument<TRawDocType> | null>;
  async findOne(args: { filter?: QueryFilter<TRawDocType>; projection?: ProjectionType<TRawDocType> | null; options?: QueryOptions<TRawDocType> & { lean: true } }): Promise<TRawDocType | null>;
  async findOne({ filter, projection, options }: { filter?: QueryFilter<TRawDocType>; projection?: ProjectionType<TRawDocType> | null; options?: QueryOptions<TRawDocType> | null }): Promise<any> {
    const doc = this.model.findOne(filter, projection);
    if (options?.populate) doc.populate(options.populate as PopulateOptions[]);
    if (options?.lean) doc.lean(options.lean);
    return await doc.exec();
  }

  async find(args: { filter?: QueryFilter<TRawDocType>; projection?: ProjectionType<TRawDocType> | null; options?: QueryOptions<TRawDocType> & { lean: false } }): Promise<HydratedDocument<TRawDocType>[]>;
  async find(args: { filter?: QueryFilter<TRawDocType>; projection?: ProjectionType<TRawDocType> | null; options?: QueryOptions<TRawDocType> & { lean: true } }): Promise<TRawDocType[]>;
  async find({ filter, projection, options }: { filter?: QueryFilter<TRawDocType>; projection?: ProjectionType<TRawDocType> | null; options?: QueryOptions<TRawDocType> | null }): Promise<any> {
    const doc = this.model.find(filter || {}, projection);
    if (options?.skip) doc.skip(options.skip);
    if (options?.limit) doc.limit(options.limit);
    if (options?.sort) doc.sort(options.sort);
    if (options?.populate) doc.populate(options.populate as PopulateOptions[]);
    if (options?.lean) doc.lean(options.lean);
    return await doc.exec();
  }

  async findById({ id, projection, options }: { id: string; projection?: ProjectionType<TRawDocType> | null; options?: QueryOptions<TRawDocType> | null }): Promise<HydratedDocument<TRawDocType> | null> {
    const doc = this.model.findById(id, projection);
    if (options?.populate) doc.populate(options.populate as PopulateOptions[]);
    return (await doc.exec()) as any;
  }

  async countDocuments({ filter }: { filter?: QueryFilter<TRawDocType> }): Promise<number> {
    return await this.model.countDocuments(filter || {});
  }

  async paginate({ filter = {}, projection, options = {}, page = 1, limit = 5 }: { filter?: QueryFilter<TRawDocType>; projection?: ProjectionType<TRawDocType> | null; options?: QueryOptions<TRawDocType>; page?: number; limit?: number }): Promise<IPaginate<TRawDocType>> {
    const skip = (page - 1) * limit;
    const count = await this.countDocuments({ filter });
    const pages = Math.ceil(count / limit);
    const docs = await this.find({ filter, projection, options: { ...options, skip, limit } as any });
    return { count, limit, pages, currentPage: page, docs };
  }

  async updateOne({ filter, update, options }: { filter: QueryFilter<TRawDocType>; update: UpdateQuery<TRawDocType>; options?: MongooseUpdateQueryOptions<TRawDocType> | null }): Promise<UpdateWriteOpResult> {
    return await this.model.updateOne(filter, { ...update, $inc: { __v: 1 } }, options);
  }
  async updateMany({ filter, update, options }: { filter: QueryFilter<TRawDocType>; update: UpdateQuery<TRawDocType>; options?: MongooseUpdateQueryOptions<TRawDocType> | null }): Promise<UpdateWriteOpResult> {
    return await this.model.updateMany(filter, update, options);
  }
  async findOneAndUpdate({ filter, update, options = { new: true } }: { filter: QueryFilter<TRawDocType>; update: UpdateQuery<TRawDocType>; options?: QueryOptions<TRawDocType> | null }): Promise<HydratedDocument<TRawDocType> | null> {
    return (await this.model.findOneAndUpdate(filter, { ...update, $inc: { __v: 1 } }, options)) as any;
  }
  async findByIdAndUpdate({ id, update, options = { new: true } }: { id: string; update: UpdateQuery<TRawDocType>; options?: QueryOptions<TRawDocType> | null }): Promise<HydratedDocument<TRawDocType> | null> {
    return (await this.model.findByIdAndUpdate(id, { ...update, $inc: { __v: 1 } }, options)) as any;
  }

  async deleteOne({ filter }: { filter: QueryFilter<TRawDocType> }): Promise<DeleteResult> {
    return await this.model.deleteOne(filter);
  }
  async deleteMany({ filter }: { filter: QueryFilter<TRawDocType> }): Promise<DeleteResult> {
    return await this.model.deleteMany(filter);
  }
  async findOneAndDelete({ filter }: { filter: QueryFilter<TRawDocType> }): Promise<HydratedDocument<TRawDocType> | null> {
    return (await this.model.findOneAndDelete(filter)) as any;
  }
  async findByIdAndDelete({ id }: { id: string }): Promise<HydratedDocument<TRawDocType> | null> {
    return (await this.model.findByIdAndDelete(id)) as any;
  }
}
