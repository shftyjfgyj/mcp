import request from '@/utils/request'

//分类:获取文章
export const getarticle=()=>{
   return request.get('/my/cate/list')
}

//分类:添加文章
export const artAddChannel=(data)=>{
   return request.post('/my/cate/add',data)
}

//分类:更新文章
export const artUpdateChannel=(data)=>{
   return request.put('/my/cate/info',data)
}

//分类:删除文章
export const artDeleteChannel=(id)=>{
    return request.delete('/my/cate/del',{
      params:{
        id
      }
    })
}



//管理:获取文章列表
export const getArticleList=(params)=>{
   return request.get('/my/article/list',{ params })
}

//管理:添加文章
export const artPublish=(data)=>{
   return request.post('/my/article/add',data)
}
//管理:更新文章
export const artGetDetailService = (id) =>
   request.get('my/article/info', { params: { id } })

//管理:更新文章
export const artEditService = (data) => request.put('my/article/info', data)

//管理:删除文章
export const artDelService = (id) => request.delete('my/article/info', { params: { id } })

