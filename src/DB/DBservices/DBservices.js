
export const create = async (model, body = {}) => {
  return model.create(body);
};

export const findOne = async (model, filter = {}, options = {}) => {
  return model.findOne(filter, options);
};

export const findById = async (model, id , selected , populate) => {
  return model.findById(id).select(selected).populate(populate);
};

export const findOneAndDelete = async (model, filter = {}) => {
  return model.findOneAndDelete(filter);
};
export const deleteMany = async (model, filter = {}) => {
  return model.deleteMany(filter);
};

export const find = async (model , select) =>{
  return model.find().select(select)
}

export const updateOne = async (model , filter = {} , update = {} , options = {}) => {
  return model.updateOne(filter , update , options)
}